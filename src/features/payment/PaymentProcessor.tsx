"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import { validatePassengerDraft } from "@/features/booking/passengerValidation";
import {
  buildBookingQueryString,
  calculateBookingFareBreakdown,
} from "@/lib/bookingValidation";
import {
  createClientIdempotencyKey,
  PAYMENT_METHODS,
} from "@/services/paymentService";
import type { PassengerDraft, ValidatedBookingContext } from "@/types/booking";
import type {
  DemoPaymentRequest,
  DemoPaymentResponse,
  PaymentMethodCategory,
  PaymentSimulationOutcome,
  PaymentUiState,
} from "@/types/payment";
import { PaymentMethodSelector } from "./PaymentMethodSelector";
import { PaymentResult } from "./PaymentResult";
import { PaymentSummary } from "./PaymentSummary";

const DRAFT_STORAGE_PREFIX = "railbook_pax_draft_v1_";

interface PaymentProcessorProps {
  booking: ValidatedBookingContext;
  draftRef?: string;
}

type DraftReadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "corrupted" }
  | { status: "ok"; draft: PassengerDraft };

const draftCache = new Map<string, { raw: string | null; state: DraftReadState }>();

function readDraftRaw(bookingKey: string): DraftReadState {
  if (typeof window === "undefined") return { status: "loading" };
  try {
    const storageKey = `${DRAFT_STORAGE_PREFIX}${bookingKey}`;
    const raw = window.sessionStorage.getItem(storageKey);
    const cached = draftCache.get(storageKey);
    if (cached && cached.raw === raw) return cached.state;

    let state: DraftReadState;
    if (!raw) {
      state = { status: "missing" };
    } else {
      const parsed = JSON.parse(raw) as PassengerDraft;
      if (
        !parsed ||
        parsed.bookingKey !== bookingKey ||
        !Array.isArray(parsed.passengers) ||
        !parsed.contact ||
        !parsed.gst ||
        !parsed.reservationPreferences
      ) {
        state = { status: "corrupted" };
      } else {
        state = { status: "ok", draft: parsed };
      }
    }

    draftCache.set(storageKey, { raw, state });
    return state;
  } catch {
    return { status: "corrupted" };
  }
}

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function PaymentProcessor({
  booking,
  draftRef,
}: PaymentProcessorProps) {
  const router = useRouter();
  const { user } = useDemoAuth();

  const bookingKey = `${booking.trainNumber}_${booking.fromCode}_${booking.toCode}_${booking.date}_${booking.classCode}_${booking.quota}`;
  const bookingQs = buildBookingQueryString({
    trainNumber: booking.trainNumber,
    from: booking.fromCode,
    to: booking.toCode,
    date: booking.date,
    travelClass: booking.classCode,
    quota: booking.quota,
    preferences: booking.searchPreferences,
  });

  const draftSuffix = draftRef
    ? `&draftRef=${encodeURIComponent(draftRef)}`
    : "";
  const reviewUrl = `/booking/review?${bookingQs}${draftSuffix}`;
  const passengersUrl = `/booking/passengers?${bookingQs}${draftSuffix}`;

  const draftState = useSyncExternalStore<DraftReadState>(
    subscribeStorage,
    () => readDraftRaw(bookingKey),
    () => ({ status: "loading" })
  );

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodCategory>("UPI");
  const [selectedSubOption, setSelectedSubOption] = useState<string>(
    PAYMENT_METHODS[0].options[0]
  );
  const [uiState, setUiState] = useState<PaymentUiState>("IDLE");
  const [response, setResponse] = useState<DemoPaymentResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Per-attempt idempotency key; regenerated only when user clicks Retry.
  const idempotencyKeyRef = useRef<string>(createClientIdempotencyKey());
  const inFlightRef = useRef<boolean>(false);

  const draftValidation = useMemo(() => {
    if (draftState.status !== "ok") return null;
    return validatePassengerDraft(
      draftState.draft.passengers,
      draftState.draft.contact,
      draftState.draft.gst
    );
  }, [draftState]);

  function handleSelectMethod(method: PaymentMethodCategory) {
    setSelectedMethod(method);
    const meta = PAYMENT_METHODS.find((m) => m.code === method);
    if (meta && meta.options[0]) {
      setSelectedSubOption(meta.options[0]);
    }
  }

  function handleRetry() {
    idempotencyKeyRef.current = createClientIdempotencyKey();
    setResponse(null);
    setErrorMessage(null);
    setUiState("IDLE");
  }

  async function handleSimulate(outcome: PaymentSimulationOutcome) {
    if (draftState.status !== "ok" || inFlightRef.current) return;
    if (!draftRef) {
      setErrorMessage(
        "Missing server draft reference. Please return to Passenger Details and save again."
      );
      setUiState("FAILED");
      return;
    }

    inFlightRef.current = true;
    setUiState("PROCESSING");
    setErrorMessage(null);

    const payload: DemoPaymentRequest = {
      idempotencyKey: idempotencyKeyRef.current,
      draftRef,
      method: selectedMethod,
      subOption: selectedSubOption,
      outcome,
      booking: {
        trainNumber: booking.trainNumber,
        from: booking.fromCode,
        to: booking.toCode,
        date: booking.date,
        travelClass: booking.classCode,
        quota: booking.quota,
        preferences: booking.searchPreferences,
      },
    };

    try {
      const res = await fetch("/api/demo-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as DemoPaymentResponse;
      setResponse(data);

      if (!res.ok || !data.ok) {
        setErrorMessage(
          data.message || "Payment validation failed on the server."
        );
        setUiState("FAILED");
        return;
      }

      if (data.status === "SUCCESS" && data.bookingRef) {
        setUiState("SUCCESS");
        router.push(
          `/booking/confirmation?ref=${encodeURIComponent(data.bookingRef)}`
        );
        return;
      }

      if (data.status === "CANCELLED") {
        setUiState("CANCELLED");
        return;
      }

      setUiState("FAILED");
    } catch {
      setErrorMessage(
        "Could not reach the simulated payment API. Please retry."
      );
      setUiState("FAILED");
    } finally {
      inFlightRef.current = false;
    }
  }

  // Require demo authentication
  if (!user) {
    return (
      <div className="portal-card overflow-hidden border-[#b8c2d3]">
        <div className="bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            Demo Login Required
          </h1>
        </div>
        <div className="p-6">
          <div className="mb-4 border-l-4 border-[#fb792b] bg-[#fff8f3] px-4 py-3 text-[13px] text-[#7c3508]">
            Please sign in using the simulated{" "}
            <strong>Continue as Demo User</strong> flow before proceeding to
            simulated payment.
          </div>
          <Link
            href={`/login?${bookingQs}`}
            className="portal-btn-primary h-[36px] px-6 text-[13px] uppercase tracking-wide"
          >
            Go to Demo Login →
          </Link>
        </div>
      </div>
    );
  }

  if (draftState.status === "loading") {
    return (
      <div className="portal-card p-6 text-[13px] font-semibold text-[#5a6577]">
        Loading booking draft for simulated payment…
      </div>
    );
  }

  if (
    draftState.status === "missing" ||
    draftState.status === "corrupted" ||
    (draftValidation && !draftValidation.isValid)
  ) {
    return (
      <div className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            Passenger Draft Missing or Invalid
          </h1>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-3">
            A valid passenger details draft is required in this session before
            simulating payment.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href={passengersUrl}
              className="portal-btn-primary h-[36px] px-5 text-[12px]"
            >
              ← Go to Passenger Details
            </Link>
            <Link
              href={reviewUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              Return to Review
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fare = calculateBookingFareBreakdown(
    booking.unitFare,
    booking.classCode,
    draftState.draft.passengers.length,
    draftState.draft.reservationPreferences.travelInsuranceOpted,
    booking.trainType
  );

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      <div className="space-y-4">
        {/* Transaction safety notice */}
        <div className="rounded-[3px] border border-[#fb792b]/60 bg-[#fff8f3] px-4 py-2 text-[12px] text-[#7c3508]">
          <strong>SIMULATED PAYMENT GATEWAY:</strong> This page performs NO real
          financial transactions. Never enter real card numbers, CVVs, UPI IDs,
          banking passwords, or OTPs.
        </div>

        {uiState === "IDLE" ? (
          <>
            <PaymentMethodSelector
              selectedMethod={selectedMethod}
              selectedSubOption={selectedSubOption}
              disabled={false}
              onSelectMethod={handleSelectMethod}
              onSelectSubOption={setSelectedSubOption}
              onSimulate={handleSimulate}
            />

            <div className="flex items-center justify-between pt-1">
              <Link
                href={reviewUrl}
                className="portal-btn-outline h-[36px] px-5 text-[12px]"
              >
                ← Back to Review Journey
              </Link>
              <span className="text-[11px] font-semibold text-[#5a6577]">
                Authenticated as {user.name} ({user.id})
              </span>
            </div>
          </>
        ) : (
          <PaymentResult
            uiState={uiState}
            response={response}
            errorMessage={errorMessage}
            reviewUrl={reviewUrl}
            onRetry={handleRetry}
          />
        )}
      </div>

      <PaymentSummary booking={booking} fare={fare} />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import {
  buildBookingQueryString,
  calculateBookingFareBreakdown,
} from "@/lib/bookingValidation";
import {
  createClientIdempotencyKey,
  PAYMENT_METHODS,
} from "@/services/paymentService";
import type { ValidatedBookingContext } from "@/types/booking";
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

interface PaymentProcessorProps {
  booking: ValidatedBookingContext;
  draftRef?: string;
}

interface MinimalPaymentDraft {
  draftRef: string;
  journeyKey: string;
  passengerCount: number;
  travelInsuranceOpted: boolean;
  updatedAt: string;
}

type PaymentDraftState =
  | { status: "loading" }
  | { status: "missing_ref" }
  | { status: "not_found"; message: string }
  | { status: "invalid"; message: string }
  | { status: "network_error"; message: string }
  | { status: "ready"; draft: MinimalPaymentDraft };

export function PaymentProcessor({
  booking,
  draftRef,
}: PaymentProcessorProps) {
  const router = useRouter();
  const { user } = useDemoAuth();

  const expectedJourneyKey = `${booking.trainNumber}_${booking.fromCode}_${booking.toCode}_${booking.date}_${booking.classCode}_${booking.quota}`;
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

  const [draftState, setDraftState] = useState<PaymentDraftState>(() =>
    draftRef ? { status: "loading" } : { status: "missing_ref" }
  );

  useEffect(() => {
    if (!draftRef) return;
    let cancelled = false;

    async function fetchMinimalDraft() {
      try {
        const res = await fetch(
          `/api/demo-drafts?ref=${encodeURIComponent(draftRef!)}&view=payment`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          ok: boolean;
          draft?: MinimalPaymentDraft;
          message?: string;
        };

        if (cancelled) return;

        if (res.status === 404) {
          setDraftState({
            status: "not_found",
            message:
              data.message ??
              "Server booking draft not found. It may have expired after a server restart.",
          });
          return;
        }

        if (!res.ok || !data.ok || !data.draft) {
          setDraftState({
            status: "invalid",
            message: data.message ?? "Invalid draft reference.",
          });
          return;
        }

        if (data.draft.journeyKey !== expectedJourneyKey) {
          setDraftState({
            status: "invalid",
            message:
              "Draft reference does not match the selected train, route, date, class, or quota.",
          });
          return;
        }

        setDraftState({ status: "ready", draft: data.draft });
      } catch {
        if (!cancelled) {
          setDraftState({
            status: "network_error",
            message:
              "Unable to reach the server to verify your booking draft. Please retry.",
          });
        }
      }
    }

    fetchMinimalDraft();
    return () => {
      cancelled = true;
    };
  }, [draftRef, expectedJourneyKey]);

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
    if (draftState.status !== "ready" || !draftRef || inFlightRef.current) {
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

  // Require demo authentication (client-side UX only; not server auth)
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
            href={`/login?${bookingQs}${draftSuffix}`}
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
        Verifying booking draft with server…
      </div>
    );
  }

  if (draftState.status !== "ready") {
    const title =
      draftState.status === "missing_ref"
        ? "Missing Server Draft Reference"
        : draftState.status === "not_found"
          ? "Server Draft Not Found"
          : draftState.status === "network_error"
            ? "Network Error Verifying Draft"
            : "Invalid Draft Reference";

    const description =
      draftState.status === "missing_ref"
        ? "A valid server-issued draft reference is required before simulating payment. Please complete Passenger Details first."
        : draftState.message;

    return (
      <div className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            {title}
          </h1>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-3">{description}</p>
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
    draftState.draft.passengerCount,
    draftState.draft.travelInsuranceOpted,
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
                Draft Ref: <strong className="font-mono">{draftState.draft.draftRef}</strong>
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

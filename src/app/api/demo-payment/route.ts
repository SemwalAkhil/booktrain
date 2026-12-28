import { NextResponse } from "next/server";
import { validatePassengerDraft } from "@/features/booking/passengerValidation";
import {
  calculateBookingFareBreakdown,
  validateBookingParams,
} from "@/lib/bookingValidation";
import { getMaxBookingIsoDate, getTodayIsoDate } from "@/lib/searchParams";
import {
  deleteInFlightPayment,
  generateBookingRef,
  generateFictionalPnr,
  generateTransactionRef,
  getIdempotentPayment,
  getInFlightPayment,
  getServerDraft,
  isValidDraftRef,
  makeJourneyKey,
  saveConfirmedBooking,
  setIdempotentPayment,
  setInFlightPayment,
} from "@/services/demoBookingStore";
import { PAYMENT_METHODS } from "@/services/paymentService";
import type {
  DemoBookingRecord,
  DemoPaymentRequest,
  DemoPaymentResponse,
  PaymentMethodCategory,
  PaymentSimulationOutcome,
} from "@/types/payment";

const VALID_METHODS = new Set<PaymentMethodCategory>([
  "UPI",
  "CARDS",
  "NET_BANKING",
  "WALLETS",
]);
const VALID_OUTCOMES = new Set<PaymentSimulationOutcome>([
  "SUCCESS",
  "FAILED",
  "CANCELLED",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<DemoPaymentResponse>(
      { ok: false, status: "ERROR", message: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  if (!isRecord(body)) {
    return NextResponse.json<DemoPaymentResponse>(
      { ok: false, status: "ERROR", message: "Invalid payment request payload." },
      { status: 400 }
    );
  }

  const req = body as Partial<DemoPaymentRequest>;
  const idempotencyKey =
    typeof req.idempotencyKey === "string" ? req.idempotencyKey.trim() : "";
  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "A valid idempotencyKey (8–128 chars) is required.",
      },
      { status: 400 }
    );
  }

  // 1. Check completed idempotent responses.
  const existing = getIdempotentPayment(idempotencyKey);
  if (existing) {
    return NextResponse.json<DemoPaymentResponse>({
      ...existing,
      duplicate: true,
    });
  }

  // 2. Concurrent request deduplication: wait for the in-flight promise.
  const inFlight = getInFlightPayment(idempotencyKey);
  if (inFlight) {
    const resolved = await inFlight;
    return NextResponse.json<DemoPaymentResponse>({
      ...resolved,
      duplicate: true,
    });
  }

  const draftRef = typeof req.draftRef === "string" ? req.draftRef.trim() : "";
  if (!draftRef || !isValidDraftRef(draftRef)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "A valid server-issued draftRef is required.",
      },
      { status: 400 }
    );
  }

  if (!req.method || !VALID_METHODS.has(req.method)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Unsupported simulated payment method.",
      },
      { status: 400 }
    );
  }

  if (!req.outcome || !VALID_OUTCOMES.has(req.outcome)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Invalid simulation outcome requested.",
      },
      { status: 400 }
    );
  }

  if (!isRecord(req.booking)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Booking context is required.",
      },
      { status: 400 }
    );
  }

  const method = req.method;
  const outcome = req.outcome;
  const bookingPayload = req.booking;
  const methodMeta = PAYMENT_METHODS.find((m) => m.code === method)!;
  const subOption =
    typeof req.subOption === "string" &&
    methodMeta.options.includes(req.subOption)
      ? req.subOption
      : methodMeta.options[0];

  // Register in-flight promise synchronously BEFORE any await so concurrent
  // identical requests always share one execution.
  let httpStatus = 200;
  const processingPromise = (async (): Promise<DemoPaymentResponse> => {
    try {
      // Retrieve authoritative passenger draft from server store.
      const storedDraft = getServerDraft(draftRef);
      if (!storedDraft) {
        httpStatus = 404;
        return {
          ok: false,
          status: "ERROR",
          message:
            "Booking draft not found on server. Please return to Passenger Details and save again.",
        };
      }

      // Authoritatively revalidate journey parameters against DEMO_TRAINS.
      const now = new Date();
      const bookingValidation = validateBookingParams(
        {
          train: bookingPayload.trainNumber,
          from: bookingPayload.from,
          to: bookingPayload.to,
          date: bookingPayload.date,
          class: bookingPayload.travelClass,
          quota: bookingPayload.quota,
          pwd: bookingPayload.preferences?.pwdConcession ? "1" : undefined,
          flex: bookingPayload.preferences?.flexibleDate ? "1" : undefined,
          berth: bookingPayload.preferences?.availableBerth ? "1" : undefined,
          pass: bookingPayload.preferences?.railwayPassConcession
            ? "1"
            : undefined,
        },
        getTodayIsoDate(now),
        getMaxBookingIsoDate(now)
      );

      if (!bookingValidation.isValid || !bookingValidation.booking) {
        httpStatus = 422;
        return {
          ok: false,
          status: "ERROR",
          message: "Booking context failed server-side validation.",
          errors: bookingValidation.errors,
        };
      }

      const validatedBooking = bookingValidation.booking;
      const currentJourneyKey = makeJourneyKey(validatedBooking);

      // Ensure draft is bound to the exact same journey.
      if (storedDraft.journeyKey !== currentJourneyKey) {
        httpStatus = 422;
        return {
          ok: false,
          status: "ERROR",
          message:
            "Draft reference does not match the selected train, route, date, class, or quota.",
        };
      }

      // Revalidate the stored server-side passenger draft before processing.
      const draftValidation = validatePassengerDraft(
        storedDraft.passengers,
        storedDraft.contact,
        storedDraft.gst
      );
      if (!draftValidation.isValid) {
        httpStatus = 422;
        return {
          ok: false,
          status: "ERROR",
          message: "Stored passenger draft failed validation.",
          errors: ["Please return to Passenger Details and fix invalid fields."],
        };
      }

      // Authoritatively recalculate fare (ignoring any forged client values).
      const authoritativeFare = calculateBookingFareBreakdown(
        validatedBooking.unitFare,
        validatedBooking.classCode,
        storedDraft.passengers.length,
        storedDraft.reservationPreferences.travelInsuranceOpted,
        validatedBooking.trainType
      );

      const transactionRef = generateTransactionRef();

      if (outcome === "FAILED") {
        const failedResp: DemoPaymentResponse = {
          ok: true,
          status: "FAILED",
          transactionRef,
          fare: authoritativeFare,
          message:
            "Simulated payment failed. No booking was confirmed and no money was charged. You may retry or switch payment methods.",
        };
        setIdempotentPayment(idempotencyKey, failedResp);
        return failedResp;
      }

      if (outcome === "CANCELLED") {
        const cancelledResp: DemoPaymentResponse = {
          ok: true,
          status: "CANCELLED",
          transactionRef,
          fare: authoritativeFare,
          message:
            "Simulated payment was cancelled by the user. No booking was confirmed.",
        };
        setIdempotentPayment(idempotencyKey, cancelledResp);
        return cancelledResp;
      }

      // Confirmed demo booking created strictly on server.
      const bookingRef = generateBookingRef();
      const pnr = generateFictionalPnr();
      const bookingRecord: DemoBookingRecord = {
        bookingRef,
        pnr,
        transactionRef,
        paymentMethod: method,
        paymentSubOption: subOption,
        status: "CONFIRMED",
        createdAt: now.toISOString(),
        journey: validatedBooking,
        passengers: storedDraft.passengers,
        contact: storedDraft.contact,
        gst: storedDraft.gst,
        reservationPreferences: storedDraft.reservationPreferences,
        fare: authoritativeFare,
      };

      saveConfirmedBooking(bookingRecord);

      const successResp: DemoPaymentResponse = {
        ok: true,
        status: "SUCCESS",
        transactionRef,
        bookingRef,
        pnr,
        fare: authoritativeFare,
        message:
          "Simulated payment succeeded. Demo booking confirmed (NOT valid for travel).",
      };
      setIdempotentPayment(idempotencyKey, successResp);
      return successResp;
    } finally {
      deleteInFlightPayment(idempotencyKey);
    }
  })();

  setInFlightPayment(idempotencyKey, processingPromise);
  const responseBody = await processingPromise;

  return NextResponse.json<DemoPaymentResponse>(responseBody, {
    status: httpStatus,
  });
}

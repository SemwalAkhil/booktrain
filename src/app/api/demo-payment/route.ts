import { randomBytes, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { validatePassengerDraft } from "@/features/booking/passengerValidation";
import {
  calculateBookingFareBreakdown,
  validateBookingParams,
} from "@/lib/bookingValidation";
import { getMaxBookingIsoDate, getTodayIsoDate } from "@/lib/searchParams";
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

// Process-scoped demo stores for idempotency protection and confirmed booking records.
// Note: SQLite/Prisma persistence is separate and not part of Phase 5B.
interface DemoPaymentStore {
  idempotency: Map<string, DemoPaymentResponse>;
  bookings: Map<string, DemoBookingRecord>;
}

const globalForStore = globalThis as unknown as {
  __railbookDemoPaymentStore?: DemoPaymentStore;
};

function getStore(): DemoPaymentStore {
  if (!globalForStore.__railbookDemoPaymentStore) {
    globalForStore.__railbookDemoPaymentStore = {
      idempotency: new Map(),
      bookings: new Map(),
    };
  }
  return globalForStore.__railbookDemoPaymentStore;
}

function generateTransactionRef(): string {
  return `TXN-${randomBytes(6).toString("hex").toUpperCase()}`;
}

function generateBookingRef(): string {
  return `RBK-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function generateFictionalPnr(): string {
  // Always starts with "9" to make fictional demo PNRs visually distinct.
  const suffix = String(randomInt(100000000, 999999999));
  return `9${suffix}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Malformed JSON request body.",
      },
      { status: 400 }
    );
  }

  if (!isRecord(body)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Invalid payment request payload.",
      },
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

  // Idempotency protection: duplicate submissions never create duplicate bookings.
  const store = getStore();
  const existing = store.idempotency.get(idempotencyKey);
  if (existing) {
    return NextResponse.json<DemoPaymentResponse>({
      ...existing,
      duplicate: true,
    });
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

  const methodMeta = PAYMENT_METHODS.find((m) => m.code === req.method)!;
  const subOption =
    typeof req.subOption === "string" &&
    methodMeta.options.includes(req.subOption)
      ? req.subOption
      : methodMeta.options[0];

  if (!isRecord(req.booking) || !isRecord(req.draft)) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Booking context and passenger draft are required.",
      },
      { status: 400 }
    );
  }

  // 1. Authoritatively revalidate journey parameters against DEMO_TRAINS.
  const now = new Date();
  const bookingValidation = validateBookingParams(
    {
      train: req.booking.trainNumber,
      from: req.booking.from,
      to: req.booking.to,
      date: req.booking.date,
      class: req.booking.travelClass,
      quota: req.booking.quota,
      pwd: req.booking.preferences?.pwdConcession ? "1" : undefined,
      flex: req.booking.preferences?.flexibleDate ? "1" : undefined,
      berth: req.booking.preferences?.availableBerth ? "1" : undefined,
      pass: req.booking.preferences?.railwayPassConcession ? "1" : undefined,
    },
    getTodayIsoDate(now),
    getMaxBookingIsoDate(now)
  );

  if (!bookingValidation.isValid || !bookingValidation.booking) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Booking context failed server-side validation.",
        errors: bookingValidation.errors,
      },
      { status: 422 }
    );
  }

  // 2. Validate passenger draft, contact info, and optional GST.
  const draftValidation = validatePassengerDraft(
    Array.isArray(req.draft.passengers) ? req.draft.passengers : [],
    req.draft.contact,
    req.draft.gst
  );

  if (!draftValidation.isValid) {
    return NextResponse.json<DemoPaymentResponse>(
      {
        ok: false,
        status: "ERROR",
        message: "Passenger details failed server-side validation.",
        errors: ["Please return to Passenger Details and fix invalid fields."],
      },
      { status: 422 }
    );
  }

  // 3. Authoritatively recompute fare (never trust client-supplied totals).
  const validatedBooking = bookingValidation.booking;
  const authoritativeFare = calculateBookingFareBreakdown(
    validatedBooking.unitFare,
    validatedBooking.classCode,
    req.draft.passengers.length,
    Boolean(req.draft.reservationPreferences?.travelInsuranceOpted),
    validatedBooking.trainType
  );

  const transactionRef = generateTransactionRef();

  // Handle simulated FAILED / CANCELLED without creating any confirmed booking.
  if (req.outcome === "FAILED") {
    const failedResponse: DemoPaymentResponse = {
      ok: true,
      status: "FAILED",
      transactionRef,
      fare: authoritativeFare,
      message:
        "Simulated payment failed. No booking was confirmed and no money was charged. You may retry or switch payment methods.",
    };
    store.idempotency.set(idempotencyKey, failedResponse);
    return NextResponse.json<DemoPaymentResponse>(failedResponse);
  }

  if (req.outcome === "CANCELLED") {
    const cancelledResponse: DemoPaymentResponse = {
      ok: true,
      status: "CANCELLED",
      transactionRef,
      fare: authoritativeFare,
      message:
        "Simulated payment was cancelled by the user. No booking was confirmed.",
    };
    store.idempotency.set(idempotencyKey, cancelledResponse);
    return NextResponse.json<DemoPaymentResponse>(cancelledResponse);
  }

  // Handle simulated SUCCESS: generate unique booking reference & fictional PNR.
  const bookingRef = generateBookingRef();
  const pnr = generateFictionalPnr();
  const bookingRecord: DemoBookingRecord = {
    bookingRef,
    pnr,
    transactionRef,
    paymentMethod: req.method,
    paymentSubOption: subOption,
    status: "CONFIRMED",
    createdAt: now.toISOString(),
    journey: validatedBooking,
    passengers: req.draft.passengers,
    contact: req.draft.contact,
    gst: req.draft.gst,
    reservationPreferences: req.draft.reservationPreferences,
    fare: authoritativeFare,
  };

  store.bookings.set(bookingRef, bookingRecord);

  const successResponse: DemoPaymentResponse = {
    ok: true,
    status: "SUCCESS",
    transactionRef,
    bookingRef,
    pnr,
    fare: authoritativeFare,
    bookingRecord,
    message:
      "Simulated payment succeeded. Demo booking confirmed (NOT valid for travel).",
  };
  store.idempotency.set(idempotencyKey, successResponse);

  return NextResponse.json<DemoPaymentResponse>(successResponse);
}

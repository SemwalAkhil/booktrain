import { randomBytes, randomInt } from "node:crypto";
import type {
  ContactDetails,
  GstDetails,
  Passenger,
  ReservationPreferences,
  ValidatedBookingContext,
} from "@/types/booking";
import type { DemoBookingRecord, DemoPaymentResponse } from "@/types/payment";

/**
 * Shared process-scoped server store for demo passenger drafts, payment
 * idempotency records, in-flight concurrency locks, and confirmed demo bookings.
 *
 * NOTE: This store lives in Node process memory (`globalThis`) and resets when
 * the server restarts. It is NOT durable production persistence.
 */
export interface ServerPassengerDraftRecord {
  draftRef: string;
  journeyKey: string;
  booking: ValidatedBookingContext;
  passengers: Passenger[];
  contact: ContactDetails;
  gst: GstDetails;
  reservationPreferences: ReservationPreferences;
  createdAt: string;
  updatedAt: string;
}

interface SharedDemoBookingStore {
  drafts: Map<string, ServerPassengerDraftRecord>;
  idempotency: Map<string, DemoPaymentResponse>;
  inFlight: Map<string, Promise<DemoPaymentResponse>>;
  bookings: Map<string, DemoBookingRecord>;
}

const globalForStore = globalThis as unknown as {
  __railbookSharedDemoStore?: SharedDemoBookingStore;
};

function getSharedStore(): SharedDemoBookingStore {
  if (!globalForStore.__railbookSharedDemoStore) {
    globalForStore.__railbookSharedDemoStore = {
      drafts: new Map(),
      idempotency: new Map(),
      inFlight: new Map(),
      bookings: new Map(),
    };
  }
  return globalForStore.__railbookSharedDemoStore;
}

const DRAFT_REF_RE = /^DRF-[0-9A-F]{12}$/;
const BOOKING_REF_RE = /^RBK-[0-9A-F]{8}$/;

export function isValidDraftRef(value: string): boolean {
  return DRAFT_REF_RE.test(value);
}

export function isValidBookingRef(value: string): boolean {
  return BOOKING_REF_RE.test(value);
}

export function generateDraftRef(): string {
  return `DRF-${randomBytes(6).toString("hex").toUpperCase()}`;
}

export function generateTransactionRef(): string {
  return `TXN-${randomBytes(6).toString("hex").toUpperCase()}`;
}

export function generateBookingRef(): string {
  return `RBK-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function generateFictionalPnr(): string {
  // Always begins with "9" to clearly distinguish fictional demo PNRs.
  return `9${String(randomInt(100000000, 999999999))}`;
}

export function makeJourneyKey(booking: {
  trainNumber: string;
  fromCode: string;
  toCode: string;
  date: string;
  classCode: string;
  quota: string;
}): string {
  return `${booking.trainNumber}_${booking.fromCode}_${booking.toCode}_${booking.date}_${booking.classCode}_${booking.quota}`;
}

export function getServerDraft(
  draftRef: string
): ServerPassengerDraftRecord | undefined {
  return getSharedStore().drafts.get(draftRef);
}

export function saveServerDraft(record: ServerPassengerDraftRecord): void {
  getSharedStore().drafts.set(record.draftRef, record);
}

export function getConfirmedBooking(
  bookingRef: string
): DemoBookingRecord | undefined {
  return getSharedStore().bookings.get(bookingRef);
}

export function saveConfirmedBooking(record: DemoBookingRecord): void {
  getSharedStore().bookings.set(record.bookingRef, record);
}

export function getIdempotentPayment(
  idempotencyKey: string
): DemoPaymentResponse | undefined {
  return getSharedStore().idempotency.get(idempotencyKey);
}

export function setIdempotentPayment(
  idempotencyKey: string,
  response: DemoPaymentResponse
): void {
  getSharedStore().idempotency.set(idempotencyKey, response);
}

export function getInFlightPayment(
  idempotencyKey: string
): Promise<DemoPaymentResponse> | undefined {
  return getSharedStore().inFlight.get(idempotencyKey);
}

export function setInFlightPayment(
  idempotencyKey: string,
  promise: Promise<DemoPaymentResponse>
): void {
  getSharedStore().inFlight.set(idempotencyKey, promise);
}

export function deleteInFlightPayment(idempotencyKey: string): void {
  getSharedStore().inFlight.delete(idempotencyKey);
}

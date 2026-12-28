import type {
  ContactDetails,
  FareBreakdown,
  GstDetails,
  Passenger,
  ReservationPreferences,
  ValidatedBookingContext,
} from "./booking";
import type { QuotaCode, SearchPreferences } from "./search";
import type { BookableClassCode } from "./train";

export type PaymentMethodCategory =
  | "UPI"
  | "CARDS"
  | "NET_BANKING"
  | "WALLETS";

export type PaymentSimulationOutcome = "SUCCESS" | "FAILED" | "CANCELLED";

export type PaymentUiState =
  | "IDLE"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED";

/**
 * Payment requests reference a server-stored draft via `draftRef` and NEVER
 * supply authoritative passenger, contact, GST, or fare data from the client.
 */
export interface DemoPaymentRequest {
  idempotencyKey: string;
  draftRef: string;
  method: PaymentMethodCategory;
  subOption: string;
  outcome: PaymentSimulationOutcome;
  booking: {
    trainNumber: string;
    from: string;
    to: string;
    date: string;
    travelClass: BookableClassCode;
    quota: QuotaCode;
    preferences: SearchPreferences;
  };
}

export interface DemoBookingRecord {
  bookingRef: string;
  pnr: string;
  transactionRef: string;
  paymentMethod: PaymentMethodCategory;
  paymentSubOption: string;
  status: "CONFIRMED";
  createdAt: string;
  journey: ValidatedBookingContext;
  passengers: Passenger[];
  contact: ContactDetails;
  gst: GstDetails;
  reservationPreferences: ReservationPreferences;
  fare: FareBreakdown;
}

export interface DemoPaymentResponse {
  ok: boolean;
  status: PaymentSimulationOutcome | "ERROR";
  transactionRef?: string;
  bookingRef?: string;
  pnr?: string;
  message: string;
  fare?: FareBreakdown;
  errors?: string[];
  duplicate?: boolean;
}

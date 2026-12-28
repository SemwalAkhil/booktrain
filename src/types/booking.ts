import type { QuotaCode, SearchPreferences } from "./search";
import type { AvailabilityStatusType, BookableClassCode } from "./train";

export type Gender = "MALE" | "FEMALE" | "TRANSGENDER";

export type BerthPreference =
  | "NO_PREFERENCE"
  | "LOWER"
  | "MIDDLE"
  | "UPPER"
  | "SIDE_LOWER"
  | "SIDE_UPPER"
  | "WINDOW_SIDE";

export interface Passenger {
  id: string;
  name: string;
  age: string; // Kept as string while editing; validated as integer 1..120
  gender: Gender;
  nationality: string;
  berthPreference: BerthPreference;
}

export interface ContactDetails {
  email: string;
  mobile: string;
}

export interface GstDetails {
  enabled: boolean;
  gstin: string;
  businessName: string;
}

export interface ReservationPreferences {
  autoUpgrade: boolean;
  bookOnlyIfConfirmBerths: boolean;
  travelInsuranceOpted: boolean;
}

export interface PassengerDraft {
  bookingKey: string;
  passengers: Passenger[];
  contact: ContactDetails;
  gst: GstDetails;
  reservationPreferences: ReservationPreferences;
  updatedAt: string;
}

export interface FareBreakdown {
  passengerCount: number;
  unitBaseFare: number;
  baseFareTotal: number;
  reservationCharge: number;
  superfastCharge: number;
  convenienceFee: number;
  simulatedGst: number;
  insuranceTotal: number;
  totalSimulatedFare: number;
  isAcClass: boolean;
}

export interface ValidatedBookingContext {
  trainNumber: string;
  trainName: string;
  trainType: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  date: string;
  departureTime: string;
  arrivalTime: string;
  arrivalDayOffset: number;
  durationMinutes: number;
  classCode: BookableClassCode;
  className: string;
  quota: QuotaCode;
  availabilityStatus: AvailabilityStatusType;
  availabilityLabel: string;
  seatsRemaining: number | null;
  unitFare: number;
  searchPreferences: SearchPreferences;
}

export const MAX_PASSENGERS = 6;
export const SIMULATED_RESERVATION_CHARGE_PER_PAX = 20;
export const SIMULATED_SUPERFAST_CHARGE_PER_PAX = 45;
export const SIMULATED_CONVENIENCE_FEE_PER_BOOKING = 15;
export const SIMULATED_INSURANCE_PER_PAX = 1;

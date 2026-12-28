import type { TravelClassCode } from "./search";

export type BookableClassCode = Exclude<TravelClassCode, "ALL">;

export type TrainType =
  | "OTHER"
  | "RAJDHANI"
  | "SHATABDI"
  | "DURONTO"
  | "VANDE_BHARAT"
  | "SUPERFAST"
  | "EXPRESS";

export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export type DepartureWindow =
  | "EARLY_MORNING"
  | "MORNING"
  | "MID_DAY"
  | "NIGHT";

export type SortOption =
  | "DEPARTURE_ASC"
  | "DEPARTURE_DESC"
  | "ARRIVAL_ASC"
  | "DURATION_ASC";

export type AvailabilityStatusType = "AVAILABLE" | "RAC" | "WL" | "REGRET";

export interface DateAvailability {
  date: string; // ISO YYYY-MM-DD
  status: AvailabilityStatusType;
  label: string; // e.g., AVAILABLE-12, RAC 10, WL 15, REGRET
  seatsRemaining: number | null;
  fare: number;
}

export interface TrainClassOption {
  classCode: BookableClassCode;
  className: string;
  baseFare: number;
}

export interface TrainStop {
  stationCode: string;
  stationName: string;
  arrival: string; // "Source" or HH:MM
  departure: string; // HH:MM or "Destination"
  haltMinutes: number;
  day: number;
  distanceKm: number;
}

export interface DemoTrain {
  number: string; // Clearly fictional 5-digit demo number
  name: string;
  trainType: TrainType;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  departureTime: string; // HH:MM
  arrivalTime: string; // HH:MM
  arrivalDayOffset: number; // 0 = same day, 1 = next day, 2 = day +2
  durationMinutes: number;
  distanceKm: number;
  runningDays: readonly DayOfWeek[];
  intermediateStopsCount: number;
  classes: readonly TrainClassOption[];
  schedule: readonly TrainStop[];
}

export interface TrainFilterState {
  classes: BookableClassCode[];
  trainTypes: TrainType[];
  departureWindows: DepartureWindow[];
  availableOnly: boolean;
}

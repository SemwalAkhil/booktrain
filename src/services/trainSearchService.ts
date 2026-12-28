import { DEMO_TRAINS, TRAIN_TYPE_OPTIONS } from "@/data/trains";
import type { QuotaCode, SearchPreferences, TravelClassCode } from "@/types/search";
import type {
  BookableClassCode,
  DateAvailability,
  DayOfWeek,
  DemoTrain,
  DepartureWindow,
  SortOption,
  TrainFilterState,
  TrainType,
} from "@/types/train";

const DAYS_BY_JS_INDEX: readonly DayOfWeek[] = [
  "SUN",
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export const DEPARTURE_WINDOW_OPTIONS: readonly {
  code: DepartureWindow;
  label: string;
  range: string;
}[] = [
  { code: "EARLY_MORNING", label: "Early Morning", range: "00:00-06:00" },
  { code: "MORNING", label: "Morning", range: "06:00-12:00" },
  { code: "MID_DAY", label: "Mid Day", range: "12:00-18:00" },
  { code: "NIGHT", label: "Night", range: "18:00-24:00" },
];

export const SORT_OPTIONS: readonly { code: SortOption; label: string }[] = [
  { code: "DEPARTURE_ASC", label: "Departure: Earliest First" },
  { code: "DEPARTURE_DESC", label: "Departure: Latest First" },
  { code: "ARRIVAL_ASC", label: "Arrival: Earliest First" },
  { code: "DURATION_ASC", label: "Duration: Fastest First" },
];

export function parseIsoDateParts(isoDate: string): { y: number; m: number; d: number } {
  const [y, m, d] = isoDate.split("-").map(Number);
  return { y, m, d };
}

export function addDaysToIso(isoDate: string, days: number): string {
  const { y, m, d } = parseIsoDateParts(isoDate);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDayOfWeek(isoDate: string): DayOfWeek {
  const { y, m, d } = parseIsoDateParts(isoDate);
  const dt = new Date(y, m - 1, d);
  return DAYS_BY_JS_INDEX[dt.getDay()];
}

export function formatShortDate(isoDate: string): string {
  const { y, m, d } = parseIsoDateParts(isoDate);
  const dt = new Date(y, m - 1, d);
  const dayName = SHORT_DAYS[dt.getDay()];
  const dayNum = String(d).padStart(2, "0");
  const monthName = SHORT_MONTHS[m - 1] ?? "";
  return `${dayName}, ${dayNum} ${monthName}`;
}

export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hrs).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function getDepartureWindow(hhmm: string): DepartureWindow {
  const minutes = timeToMinutes(hhmm);
  if (minutes < 360) return "EARLY_MORNING";
  if (minutes < 720) return "MORNING";
  if (minutes < 1080) return "MID_DAY";
  return "NIGHT";
}

export function getTrainTypeLabel(type: TrainType): string {
  return TRAIN_TYPE_OPTIONS.find((t) => t.code === type)?.label ?? type;
}

export function getQuotaFareMultiplier(quota: QuotaCode): number {
  switch (quota) {
    case "TATKAL":
      return 1.3;
    case "PREMIUM TATKAL":
      return 1.5;
    default:
      return 1.0;
  }
}

function deterministicHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function computeDateAvailability(
  train: DemoTrain,
  classCode: BookableClassCode,
  quota: QuotaCode,
  isoDate: string
): DateAvailability {
  const cls = train.classes.find((c) => c.classCode === classCode);
  const baseFare = cls ? cls.baseFare : 500;
  const fare = Math.round(baseFare * getQuotaFareMultiplier(quota));

  const hash = deterministicHash(`${train.number}|${classCode}|${quota}|${isoDate}`);
  const bucket = hash % 10;

  if (bucket <= 4) {
    const seats = [12, 5, 24, 18, 8][bucket];
    return {
      date: isoDate,
      status: "AVAILABLE",
      label: `AVAILABLE-${seats}`,
      seatsRemaining: seats,
      fare,
    };
  }
  if (bucket <= 6) {
    const rac = bucket === 5 ? 10 : 4;
    return {
      date: isoDate,
      status: "RAC",
      label: `RAC ${rac}`,
      seatsRemaining: rac,
      fare,
    };
  }
  if (bucket <= 8) {
    const wl = bucket === 7 ? 15 : 8;
    return {
      date: isoDate,
      status: "WL",
      label: `WL ${wl}`,
      seatsRemaining: null,
      fare,
    };
  }
  return {
    date: isoDate,
    status: "REGRET",
    label: "REGRET",
    seatsRemaining: 0,
    fare,
  };
}

/**
 * Computes availability for the next 6 upcoming running days starting from `startDateIso`,
 * bounded by `maxIso`.
 */
export function doesTrainRunOnDate(train: DemoTrain, isoDate: string): boolean {
  const dow = getDayOfWeek(isoDate);
  return train.runningDays.includes(dow);
}

export function getNextSixAvailableDates(
  train: DemoTrain,
  classCode: BookableClassCode,
  quota: QuotaCode,
  startDateIso: string,
  maxIso: string,
  count = 6
): DateAvailability[] {
  const results: DateAvailability[] = [];
  let cursor = startDateIso;
  let guard = 0;

  while (results.length < count && cursor <= maxIso && guard < 45) {
    const dow = getDayOfWeek(cursor);
    if (train.runningDays.includes(dow)) {
      results.push(computeDateAvailability(train, classCode, quota, cursor));
    }
    cursor = addDaysToIso(cursor, 1);
    guard += 1;
  }

  return results;
}

export function searchDemoTrains(fromCode: string, toCode: string): DemoTrain[] {
  const from = fromCode.trim().toUpperCase();
  const to = toCode.trim().toUpperCase();
  return DEMO_TRAINS.filter(
    (train) => train.fromCode === from && train.toCode === to
  );
}

export function hasAvailableSeatOnDate(
  train: DemoTrain,
  dateIso: string,
  quota: QuotaCode,
  allowedClasses: readonly BookableClassCode[]
): boolean {
  const candidateClasses =
    allowedClasses.length > 0
      ? train.classes.filter((c) => allowedClasses.includes(c.classCode))
      : train.classes;

  return candidateClasses.some((cls) => {
    const av = computeDateAvailability(train, cls.classCode, quota, dateIso);
    return av.status === "AVAILABLE" || av.status === "RAC";
  });
}

export function filterAndSortTrains(
  trains: readonly DemoTrain[],
  filters: TrainFilterState,
  sortBy: SortOption,
  dateIso: string,
  quota: QuotaCode
): DemoTrain[] {
  const filtered = trains.filter((train) => {
    if (filters.classes.length > 0) {
      const hasClass = train.classes.some((c) =>
        filters.classes.includes(c.classCode)
      );
      if (!hasClass) return false;
    }

    if (filters.trainTypes.length > 0) {
      if (!filters.trainTypes.includes(train.trainType)) return false;
    }

    if (filters.departureWindows.length > 0) {
      const window = getDepartureWindow(train.departureTime);
      if (!filters.departureWindows.includes(window)) return false;
    }

    if (filters.availableOnly) {
      if (!hasAvailableSeatOnDate(train, dateIso, quota, filters.classes)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "DEPARTURE_ASC":
        return timeToMinutes(a.departureTime) - timeToMinutes(b.departureTime);
      case "DEPARTURE_DESC":
        return timeToMinutes(b.departureTime) - timeToMinutes(a.departureTime);
      case "ARRIVAL_ASC":
        return (
          a.arrivalDayOffset * 1440 +
          timeToMinutes(a.arrivalTime) -
          (b.arrivalDayOffset * 1440 + timeToMinutes(b.arrivalTime))
        );
      case "DURATION_ASC":
        return a.durationMinutes - b.durationMinutes;
      default:
        return 0;
    }
  });

  return sorted;
}

export function buildModifySearchUrl(params: {
  from: string;
  to: string;
  date: string;
  travelClass: TravelClassCode;
  quota: QuotaCode;
  preferences: SearchPreferences;
}): string {
  const search = new URLSearchParams();
  search.set("from", params.from);
  search.set("to", params.to);
  search.set("date", params.date);
  search.set("class", params.travelClass);
  search.set("quota", params.quota);
  if (params.preferences.pwdConcession) search.set("pwd", "1");
  if (params.preferences.flexibleDate) search.set("flex", "1");
  if (params.preferences.availableBerth) search.set("berth", "1");
  if (params.preferences.railwayPassConcession) search.set("pass", "1");
  return `/?${search.toString()}`;
}

export function buildBookingHandoffUrl(params: {
  trainNumber: string;
  from: string;
  to: string;
  date: string;
  travelClass: BookableClassCode;
  quota: QuotaCode;
  preferences?: SearchPreferences;
  // Optional informational params only — server ALWAYS revalidates against DEMO_TRAINS
  fare?: number;
  availabilityLabel?: string;
}): string {
  const search = new URLSearchParams();
  search.set("train", params.trainNumber);
  search.set("from", params.from);
  search.set("to", params.to);
  search.set("date", params.date);
  search.set("class", params.travelClass);
  search.set("quota", params.quota);
  if (params.fare !== undefined) search.set("fare", String(params.fare));
  if (params.availabilityLabel) search.set("status", params.availabilityLabel);
  if (params.preferences?.pwdConcession) search.set("pwd", "1");
  if (params.preferences?.flexibleDate) search.set("flex", "1");
  if (params.preferences?.availableBerth) search.set("berth", "1");
  if (params.preferences?.railwayPassConcession) search.set("pass", "1");
  return `/login?${search.toString()}`;
}

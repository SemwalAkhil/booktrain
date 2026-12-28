import { DEMO_ADVANCE_RESERVATION_DAYS, QUOTA_OPTIONS, TRAVEL_CLASS_OPTIONS } from "@/data/searchOptions";
import { findStationByCode } from "@/data/stations";
import type {
  QuotaCode,
  SearchPreferences,
  SearchValidationErrors,
  TrainSearchQuery,
  TravelClassCode,
} from "@/types/search";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(now: Date): string {
  return toIsoDate(now);
}

export function getMaxBookingIsoDate(now: Date): string {
  const max = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  max.setDate(max.getDate() + DEMO_ADVANCE_RESERVATION_DAYS);
  return toIsoDate(max);
}

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function formatDisplayDate(isoDate: string): string {
  if (!isValidIsoDate(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

export function validateTrainSearch(
  input: {
    fromCode: string | null;
    fromText: string;
    toCode: string | null;
    toText: string;
    date: string;
  },
  todayIso: string,
  maxIso: string
): SearchValidationErrors {
  const errors: SearchValidationErrors = {};

  const fromStation = findStationByCode(input.fromCode);
  if (!input.fromText.trim()) {
    errors.from = "Please select a valid origin station.";
  } else if (!fromStation) {
    errors.from = "Unrecognized origin station. Please choose from suggestions.";
  }

  const toStation = findStationByCode(input.toCode);
  if (!input.toText.trim()) {
    errors.to = "Please select a valid destination station.";
  } else if (!toStation) {
    errors.to = "Unrecognized destination station. Please choose from suggestions.";
  }

  if (fromStation && toStation && fromStation.code === toStation.code) {
    errors.to = "Origin and destination stations cannot be the same.";
  }

  if (!input.date || !isValidIsoDate(input.date)) {
    errors.date = "Please choose a valid journey date.";
  } else if (input.date < todayIso) {
    errors.date = "Past dates cannot be selected for travel.";
  } else if (input.date > maxIso) {
    errors.date = `Demo booking range allows up to ${DEMO_ADVANCE_RESERVATION_DAYS} days ahead.`;
  }

  return errors;
}

export function buildTrainSearchUrl(query: TrainSearchQuery): string {
  const params = new URLSearchParams();
  params.set("from", query.from.toUpperCase());
  params.set("to", query.to.toUpperCase());
  params.set("date", query.date);
  params.set("class", query.travelClass);
  params.set("quota", query.quota);

  if (query.preferences.pwdConcession) params.set("pwd", "1");
  if (query.preferences.flexibleDate) params.set("flex", "1");
  if (query.preferences.availableBerth) params.set("berth", "1");
  if (query.preferences.railwayPassConcession) params.set("pass", "1");

  return `/trains?${params.toString()}`;
}

export interface ParsedSearchParams {
  from?: string;
  to?: string;
  date?: string;
  travelClass: TravelClassCode;
  quota: QuotaCode;
  preferences: SearchPreferences;
  hasAnyParam: boolean;
  isValid: boolean;
  errors: SearchValidationErrors;
}

function getSingleParam(
  raw: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = raw[key];
  if (Array.isArray(value)) return value[0];
  return value;
}

export function parseTrainSearchParams(
  raw: Record<string, string | string[] | undefined>,
  todayIso: string,
  maxIso: string
): ParsedSearchParams {
  const fromRaw = getSingleParam(raw, "from")?.trim().toUpperCase();
  const toRaw = getSingleParam(raw, "to")?.trim().toUpperCase();
  const dateRaw = getSingleParam(raw, "date")?.trim();
  const classRaw = getSingleParam(raw, "class")?.trim().toUpperCase();
  const quotaRaw = getSingleParam(raw, "quota")?.trim().toUpperCase();

  const validClass = TRAVEL_CLASS_OPTIONS.some((c) => c.code === classRaw)
    ? (classRaw as TravelClassCode)
    : "ALL";
  const validQuota = QUOTA_OPTIONS.some((q) => q.code === quotaRaw)
    ? (quotaRaw as QuotaCode)
    : "GENERAL";

  const preferences: SearchPreferences = {
    pwdConcession: getSingleParam(raw, "pwd") === "1",
    flexibleDate: getSingleParam(raw, "flex") === "1",
    availableBerth: getSingleParam(raw, "berth") === "1",
    railwayPassConcession: getSingleParam(raw, "pass") === "1",
  };

  const hasAnyParam = Boolean(fromRaw || toRaw || dateRaw || classRaw || quotaRaw);
  const errors = hasAnyParam
    ? validateTrainSearch(
        {
          fromCode: fromRaw ?? null,
          fromText: fromRaw ?? "",
          toCode: toRaw ?? null,
          toText: toRaw ?? "",
          date: dateRaw ?? "",
        },
        todayIso,
        maxIso
      )
    : {};

  return {
    from: fromRaw,
    to: toRaw,
    date: dateRaw,
    travelClass: validClass,
    quota: validQuota,
    preferences,
    hasAnyParam,
    isValid: hasAnyParam && Object.keys(errors).length === 0,
    errors,
  };
}

import { QUOTA_OPTIONS } from "@/data/searchOptions";
import { DEMO_TRAINS } from "@/data/trains";
import { isValidIsoDate } from "@/lib/searchParams";
import {
  computeDateAvailability,
  doesTrainRunOnDate,
} from "@/services/trainSearchService";
import {
  SIMULATED_CONVENIENCE_FEE_PER_BOOKING,
  SIMULATED_INSURANCE_PER_PAX,
  SIMULATED_RESERVATION_CHARGE_PER_PAX,
  SIMULATED_SUPERFAST_CHARGE_PER_PAX,
  type FareBreakdown,
  type ValidatedBookingContext,
} from "@/types/booking";
import type { QuotaCode, SearchPreferences } from "@/types/search";
import type { BookableClassCode } from "@/types/train";

const AC_CLASSES: ReadonlySet<BookableClassCode> = new Set([
  "1A",
  "2A",
  "3A",
  "3E",
  "CC",
  "EC",
  "EA",
  "EV",
]);

function getSingleParam(
  raw: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

export interface BookingValidationResult {
  hasBookingParams: boolean;
  isValid: boolean;
  errors: string[];
  booking?: ValidatedBookingContext;
}

/**
 * Authoritatively revalidates all booking query parameters against the
 * fictional DEMO_TRAINS dataset. Client-supplied trainName, fare, and
 * availability status parameters are intentionally IGNORED and recomputed.
 */
export function validateBookingParams(
  raw: Record<string, string | string[] | undefined>,
  todayIso: string,
  maxIso: string
): BookingValidationResult {
  const trainParam = getSingleParam(raw, "train")?.trim();
  const fromParam = getSingleParam(raw, "from")?.trim().toUpperCase();
  const toParam = getSingleParam(raw, "to")?.trim().toUpperCase();
  const dateParam = getSingleParam(raw, "date")?.trim();
  const classParam = getSingleParam(raw, "class")?.trim().toUpperCase();
  const quotaParam = getSingleParam(raw, "quota")?.trim().toUpperCase();

  const hasBookingParams = Boolean(
    trainParam || fromParam || toParam || dateParam || classParam || quotaParam
  );

  if (!hasBookingParams) {
    return {
      hasBookingParams: false,
      isValid: false,
      errors: [],
    };
  }

  const errors: string[] = [];

  if (!trainParam) {
    errors.push("Missing train number in booking request.");
  }
  const train = trainParam
    ? DEMO_TRAINS.find((t) => t.number === trainParam)
    : undefined;

  if (trainParam && !train) {
    errors.push(
      `Invalid or unrecognized demo train number (${trainParam}).`
    );
  }

  if (train) {
    if (!fromParam || fromParam !== train.fromCode) {
      errors.push(
        `Origin station (${fromParam ?? "missing"}) does not match train ${train.number} (${train.fromCode}).`
      );
    }
    if (!toParam || toParam !== train.toCode) {
      errors.push(
        `Destination station (${toParam ?? "missing"}) does not match train ${train.number} (${train.toCode}).`
      );
    }
  }

  const matchedClass =
    train && classParam
      ? train.classes.find((c) => c.classCode === classParam)
      : undefined;

  if (train && (!classParam || !matchedClass)) {
    errors.push(
      `Class (${classParam ?? "missing"}) is not offered on demo train ${train.number}.`
    );
  }

  const validQuota = QUOTA_OPTIONS.find((q) => q.code === quotaParam)?.code;
  if (!quotaParam || !validQuota) {
    errors.push(
      `Invalid or missing booking quota (${quotaParam ?? "missing"}).`
    );
  }

  if (!dateParam || !isValidIsoDate(dateParam)) {
    errors.push("Invalid or missing journey date.");
  } else if (dateParam < todayIso) {
    errors.push("Past journey dates cannot be booked.");
  } else if (dateParam > maxIso) {
    errors.push("Selected journey date exceeds the demo advance reservation window.");
  } else if (train && !doesTrainRunOnDate(train, dateParam)) {
    errors.push(
      `Train ${train.name} (${train.number}) does not operate on ${dateParam}.`
    );
  }

  if (errors.length > 0 || !train || !matchedClass || !validQuota || !dateParam) {
    return {
      hasBookingParams: true,
      isValid: false,
      errors,
    };
  }

  const availability = computeDateAvailability(
    train,
    matchedClass.classCode,
    validQuota,
    dateParam
  );

  // Only AVAILABLE and RAC statuses are eligible for demo booking.
  if (availability.status === "WL") {
    errors.push(
      `Booking is currently not allowed for Waitlist (${availability.label}) in this demo.`
    );
  } else if (availability.status === "REGRET") {
    errors.push("Booking is closed for this train/date (REGRET status).");
  }

  if (errors.length > 0) {
    return {
      hasBookingParams: true,
      isValid: false,
      errors,
    };
  }

  const searchPreferences: SearchPreferences = {
    pwdConcession: getSingleParam(raw, "pwd") === "1",
    flexibleDate: getSingleParam(raw, "flex") === "1",
    availableBerth: getSingleParam(raw, "berth") === "1",
    railwayPassConcession: getSingleParam(raw, "pass") === "1",
  };

  return {
    hasBookingParams: true,
    isValid: true,
    errors: [],
    booking: {
      trainNumber: train.number,
      trainName: train.name,
      trainType: train.trainType,
      fromCode: train.fromCode,
      fromName: train.fromName,
      toCode: train.toCode,
      toName: train.toName,
      date: dateParam,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      arrivalDayOffset: train.arrivalDayOffset,
      durationMinutes: train.durationMinutes,
      classCode: matchedClass.classCode,
      className: matchedClass.className,
      quota: validQuota as QuotaCode,
      availabilityStatus: availability.status,
      availabilityLabel: availability.label,
      seatsRemaining: availability.seatsRemaining,
      unitFare: availability.fare,
      searchPreferences,
    },
  };
}

export function buildBookingQueryString(booking: {
  trainNumber: string;
  from: string;
  to: string;
  date: string;
  travelClass: BookableClassCode;
  quota: QuotaCode;
  preferences?: SearchPreferences;
}): string {
  const params = new URLSearchParams();
  params.set("train", booking.trainNumber);
  params.set("from", booking.from);
  params.set("to", booking.to);
  params.set("date", booking.date);
  params.set("class", booking.travelClass);
  params.set("quota", booking.quota);

  if (booking.preferences?.pwdConcession) params.set("pwd", "1");
  if (booking.preferences?.flexibleDate) params.set("flex", "1");
  if (booking.preferences?.availableBerth) params.set("berth", "1");
  if (booking.preferences?.railwayPassConcession) params.set("pass", "1");

  return params.toString();
}

const SUPERFAST_TYPES: ReadonlySet<string> = new Set([
  "SUPERFAST",
  "RAJDHANI",
  "SHATABDI",
  "DURONTO",
  "VANDE_BHARAT",
]);

export function calculateBookingFareBreakdown(
  unitBaseFare: number,
  classCode: BookableClassCode,
  passengerCount: number,
  travelInsuranceOpted: boolean,
  trainType?: string
): FareBreakdown {
  const count = Math.max(0, Math.floor(passengerCount));
  const isAcClass = AC_CLASSES.has(classCode);
  const baseFareTotal = unitBaseFare * count;
  const reservationCharge = SIMULATED_RESERVATION_CHARGE_PER_PAX * count;
  const superfastCharge =
    trainType && SUPERFAST_TYPES.has(trainType.toUpperCase())
      ? SIMULATED_SUPERFAST_CHARGE_PER_PAX * count
      : 0;
  const convenienceFee = count > 0 ? SIMULATED_CONVENIENCE_FEE_PER_BOOKING : 0;
  const simulatedGst = isAcClass ? Math.round(baseFareTotal * 0.05) : 0;
  const insuranceTotal =
    travelInsuranceOpted && count > 0 ? SIMULATED_INSURANCE_PER_PAX * count : 0;

  return {
    passengerCount: count,
    unitBaseFare,
    baseFareTotal,
    reservationCharge,
    superfastCharge,
    convenienceFee,
    simulatedGst,
    insuranceTotal,
    totalSimulatedFare:
      baseFareTotal +
      reservationCharge +
      superfastCharge +
      convenienceFee +
      simulatedGst +
      insuranceTotal,
    isAcClass,
  };
}

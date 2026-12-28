"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_DAYS_OF_WEEK } from "@/data/trains";
import {
  addDaysToIso,
  buildBookingHandoffUrl,
  doesTrainRunOnDate,
  formatDuration,
  formatShortDate,
  getNextSixAvailableDates,
  getTrainTypeLabel,
} from "@/services/trainSearchService";
import type { QuotaCode, SearchPreferences, TravelClassCode } from "@/types/search";
import type { BookableClassCode, DateAvailability, DemoTrain } from "@/types/train";
import { ClassAvailability } from "./ClassAvailability";
import { TrainSchedule } from "./TrainSchedule";

interface TrainCardProps {
  train: DemoTrain;
  journeyDate: string;
  maxDate: string;
  quota: QuotaCode;
  preferredClass: TravelClassCode;
  preferences: SearchPreferences;
}

const DAY_SINGLE_LETTER: Record<string, string> = {
  MON: "M",
  TUE: "T",
  WED: "W",
  THU: "T",
  FRI: "F",
  SAT: "S",
  SUN: "S",
};

export function TrainCard({
  train,
  journeyDate,
  maxDate,
  quota,
  preferredClass,
  preferences,
}: TrainCardProps) {
  const router = useRouter();

  const initialClass: BookableClassCode | null =
    preferredClass !== "ALL" &&
    train.classes.some((c) => c.classCode === preferredClass)
      ? preferredClass
      : train.classes[0]?.classCode ?? null;

  const [selectedClass, setSelectedClass] = useState<BookableClassCode | null>(
    initialClass
  );
  // Keep selectedDate anchored to the searched journeyDate — never silently change it.
  const [selectedDate, setSelectedDate] = useState<string | null>(journeyDate);
  const [showSchedule, setShowSchedule] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const runsOnSearchedDate = doesTrainRunOnDate(train, journeyDate);

  const availabilityDates = useMemo(() => {
    if (!selectedClass) return [];
    return getNextSixAvailableDates(
      train,
      selectedClass,
      quota,
      journeyDate,
      maxDate,
      6
    );
  }, [train, selectedClass, quota, journeyDate, maxDate]);

  const selectedAvailability: DateAvailability | undefined = useMemo(() => {
    if (!selectedDate) return undefined;
    return availabilityDates.find((a) => a.date === selectedDate);
  }, [availabilityDates, selectedDate]);

  const selectedDateOperates = selectedDate
    ? doesTrainRunOnDate(train, selectedDate)
    : false;

  const effectiveDate = selectedDate ?? journeyDate;
  const arrivalDateIso = addDaysToIso(effectiveDate, train.arrivalDayOffset);

  function handleSelectClass(code: BookableClassCode) {
    setSelectedClass(code);
    setBookingError(null);
  }

  function handleSelectDate(entry: DateAvailability) {
    setSelectedDate(entry.date);
    setBookingError(null);
  }

  const isEligible =
    Boolean(selectedClass) &&
    Boolean(selectedDate) &&
    selectedDateOperates &&
    Boolean(selectedAvailability) &&
    (selectedAvailability?.status === "AVAILABLE" ||
      selectedAvailability?.status === "RAC");

  function handleBookNow() {
    if (!selectedClass) {
      setBookingError("Please select a travel class before clicking Book Now.");
      return;
    }
    if (!selectedDate) {
      setBookingError("Please select a journey date card above.");
      return;
    }
    if (!selectedDateOperates) {
      setBookingError(
        `This train does not operate on ${formatShortDate(selectedDate)}. Please pick an operating date card above.`
      );
      return;
    }
    if (!selectedAvailability) {
      setBookingError("Availability could not be loaded for the selected date.");
      return;
    }
    if (selectedAvailability.status === "WL") {
      setBookingError(
        `Waitlist (${selectedAvailability.label}) cannot be booked in this demo. Select an AVAILABLE or RAC date.`
      );
      return;
    }
    if (selectedAvailability.status === "REGRET") {
      setBookingError(
        "REGRET status selected — no demo seats available for booking on this date."
      );
      return;
    }

    setBookingError(null);
    const url = buildBookingHandoffUrl({
      trainNumber: train.number,
      from: train.fromCode,
      to: train.toCode,
      date: selectedAvailability.date,
      travelClass: selectedClass,
      quota,
      preferences,
      fare: selectedAvailability.fare,
      availabilityLabel: selectedAvailability.label,
    });
    router.push(url);
  }

  const statusBadgeText = selectedAvailability?.status === "RAC"
    ? "RAC Eligible"
    : selectedAvailability?.status === "AVAILABLE"
      ? "Confirmed Eligible"
      : selectedAvailability?.status === "WL"
        ? "Waitlist (Blocked in Demo)"
        : selectedAvailability?.status === "REGRET"
          ? "Closed (REGRET)"
          : "Not Operating";

  return (
    <article className="portal-card overflow-hidden border-[#b8c2d3]">
      {/* Train card top header bar */}
      <div className="flex items-center justify-between gap-4 border-b border-[#d5dbe5] bg-[#f7f8fb] px-4 py-2">
        <div className="flex items-center gap-2.5">
          <h3 className="m-0 text-[15px] font-bold uppercase tracking-tight text-[#213d77]">
            {train.name} ({train.number})
          </h3>
          <span className="rounded-[2px] border border-[#213d77]/30 bg-[#eef3fb] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#213d77]">
            {getTrainTypeLabel(train.trainType)}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Running days indicator */}
          <div className="flex items-center gap-1 text-[11px]">
            <span className="mr-1 font-semibold text-[#5a6577]">Runs On:</span>
            {ALL_DAYS_OF_WEEK.map((day) => {
              const runs = train.runningDays.includes(day);
              return (
                <span
                  key={day}
                  title={day}
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-[2px] text-[10px] font-bold ${
                    runs
                      ? "bg-[#213d77] text-white"
                      : "bg-[#e5e9f0] text-[#8d96a6]"
                  }`}
                >
                  {DAY_SINGLE_LETTER[day]}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowSchedule((prev) => !prev)}
            aria-expanded={showSchedule}
            className="cursor-pointer border-0 bg-transparent p-0 text-[12px] font-bold text-[#213d77] underline hover:text-[#fb792b]"
          >
            {showSchedule ? "Hide Schedule" : "Train Schedule"}
          </button>
        </div>
      </div>

      {/* Main train details body */}
      <div className="px-4 py-3">
        {/* Non-operating date notice */}
        {!runsOnSearchedDate && selectedDate === journeyDate && (
          <div
            role="status"
            className="mb-2.5 rounded-[2px] border border-[#d97706]/50 bg-[#fffbeb] px-3 py-1.5 text-[12px] font-semibold text-[#92400e]"
          >
            This train does <strong>not</strong> operate on{" "}
            <strong>{formatShortDate(journeyDate)}</strong>. Booking is disabled
            for that date. Select one of the upcoming operating dates below to
            book.
          </div>
        )}

        {/* Timing row */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
          {/* Departure */}
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-[19px] font-bold text-[#1f2937]">
                {train.departureTime}
              </span>
              <span className="text-[13px] font-bold text-[#213d77]">
                {train.fromName} ({train.fromCode})
              </span>
            </div>
            <div className="text-[11px] font-semibold text-[#5a6577]">
              {formatShortDate(effectiveDate)}
            </div>
          </div>

          {/* Duration & stops */}
          <div className="min-w-[180px] text-center">
            <div className="text-[12px] font-bold text-[#1f2937]">
              {formatDuration(train.durationMinutes)}
            </div>
            <div className="my-0.5 flex items-center gap-1.5">
              <div className="h-[1px] flex-1 bg-[#b8c2d3]" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                {train.distanceKm} km
              </span>
              <div className="h-[1px] flex-1 bg-[#b8c2d3]" />
            </div>
            <div className="text-[11px] font-semibold text-[#5a6577]">
              {train.intermediateStopsCount === 0
                ? "Non-stop"
                : `${train.intermediateStopsCount} intermediate ${
                    train.intermediateStopsCount === 1 ? "stop" : "stops"
                  }`}
            </div>
          </div>

          {/* Arrival */}
          <div className="text-right">
            <div className="flex items-baseline justify-end gap-2">
              <span className="text-[19px] font-bold text-[#1f2937]">
                {train.arrivalTime}
              </span>
              <span className="text-[13px] font-bold text-[#213d77]">
                {train.toName} ({train.toCode})
              </span>
            </div>
            <div className="text-[11px] font-semibold text-[#5a6577]">
              {formatShortDate(arrivalDateIso)}
              {train.arrivalDayOffset > 0 && (
                <span className="ml-1 text-[#fb792b]">
                  (+{train.arrivalDayOffset}{" "}
                  {train.arrivalDayOffset === 1 ? "day" : "days"})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Class tabs and 6-date availability strip */}
        <ClassAvailability
          classes={train.classes}
          quota={quota}
          selectedClass={selectedClass}
          selectedDate={selectedDate}
          availabilityDates={availabilityDates}
          onSelectClass={handleSelectClass}
          onSelectDate={handleSelectDate}
        />

        {/* Expandable schedule */}
        {showSchedule && (
          <TrainSchedule
            trainNumber={train.number}
            trainName={train.name}
            stops={train.schedule}
          />
        )}

        {/* Validation feedback */}
        {bookingError && (
          <div
            role="alert"
            className="mt-2.5 rounded-[2px] border border-[#b91c1c]/40 bg-[#fef2f2] px-3 py-1.5 text-[12px] font-semibold text-[#991b1b]"
          >
            {bookingError}
          </div>
        )}

        {/* Bottom action bar */}
        <div className="mt-3 flex items-center justify-between border-t border-[#e5e9f0] pt-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBookNow}
              disabled={!isEligible}
              className={`h-[34px] rounded-[3px] px-5 text-[12px] font-bold uppercase tracking-wide transition-colors ${
                !isEligible
                  ? "cursor-not-allowed border border-[#cbd5e1] bg-[#e2e8f0] text-[#64748b]"
                  : selectedAvailability?.status === "RAC"
                    ? "cursor-pointer border border-[#b45309] bg-[#d97706] text-white hover:bg-[#b45309]"
                    : "portal-btn-primary cursor-pointer"
              }`}
            >
              {selectedAvailability?.status === "RAC"
                ? "Book Now (RAC)"
                : "Book Now"}
            </button>

            {selectedClass && selectedAvailability ? (
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1f2937]">
                <span>
                  Selected:{" "}
                  <span className="font-bold text-[#213d77]">{selectedClass}</span>{" "}
                  •{" "}
                  <span className="font-bold text-[#213d77]">
                    {formatShortDate(selectedAvailability.date)}
                  </span>{" "}
                  •{" "}
                  <span className="font-mono font-bold text-[#1f2937]">
                    ₹{selectedAvailability.fare}
                  </span>
                </span>
                <span
                  className={`rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                    selectedAvailability.status === "AVAILABLE"
                      ? "bg-[#eef8f2] text-[#1b6e3c]"
                      : selectedAvailability.status === "RAC"
                        ? "bg-[#fff9eb] text-[#8a5a00]"
                        : selectedAvailability.status === "WL"
                          ? "bg-[#fff3eb] text-[#b45309]"
                          : "bg-[#fef2f2] text-[#991b1b]"
                  }`}
                >
                  {statusBadgeText}
                </span>
              </div>
            ) : (
              <span className="text-[12px] font-medium text-[#5a6577]">
                {!selectedDateOperates
                  ? "Searched date is not an operating day — click an available date above."
                  : "Select a class and journey date to continue."}
              </span>
            )}
          </div>

          <span className="rounded-[2px] border border-[#d5dbe5] bg-[#f7f8fb] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5a6577]">
            Simulated Demo Data
          </span>
        </div>
      </div>
    </article>
  );
}

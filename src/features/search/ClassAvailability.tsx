"use client";

import { formatShortDate, getQuotaFareMultiplier } from "@/services/trainSearchService";
import type { QuotaCode } from "@/types/search";
import type {
  AvailabilityStatusType,
  BookableClassCode,
  DateAvailability,
  TrainClassOption,
} from "@/types/train";

interface ClassAvailabilityProps {
  classes: readonly TrainClassOption[];
  quota: QuotaCode;
  selectedClass: BookableClassCode | null;
  selectedDate: string | null;
  availabilityDates: readonly DateAvailability[];
  onSelectClass: (code: BookableClassCode) => void;
  onSelectDate: (entry: DateAvailability) => void;
}

function getStatusStyles(status: AvailabilityStatusType): string {
  switch (status) {
    case "AVAILABLE":
      return "text-[#1b6e3c]";
    case "RAC":
      return "text-[#8a5a00]";
    case "WL":
      return "text-[#b45309]";
    case "REGRET":
      return "text-[#991b1b]";
  }
}

export function ClassAvailability({
  classes,
  quota,
  selectedClass,
  selectedDate,
  availabilityDates,
  onSelectClass,
  onSelectDate,
}: ClassAvailabilityProps) {
  const multiplier = getQuotaFareMultiplier(quota);

  return (
    <div className="mt-3">
      {/* Horizontal row of class tabs */}
      <div className="flex flex-wrap items-stretch gap-2">
        {classes.map((cls) => {
          const isSelected = selectedClass === cls.classCode;
          const displayFare = Math.round(cls.baseFare * multiplier);
          return (
            <button
              key={cls.classCode}
              type="button"
              onClick={() => onSelectClass(cls.classCode)}
              aria-pressed={isSelected}
              className={`min-w-[126px] cursor-pointer rounded-[3px] border px-3 py-2 text-left transition-colors ${
                isSelected
                  ? "border-[#213d77] bg-[#eef3fb] shadow-[inset_0_0_0_1px_#213d77]"
                  : "border-[#d5dbe5] bg-[#f7f8fb] hover:border-[#213d77] hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#213d77]">
                  {cls.className} ({cls.classCode})
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-bold text-[#1f2937]">
                  ₹{displayFare}
                </span>
                <span className="font-semibold text-[#5a6577]">
                  {isSelected ? "Selected" : "Check Dates"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Next 6 demo dates for selected class */}
      {selectedClass && (
        <div className="mt-2.5 rounded-[3px] border border-[#d5dbe5] bg-[#f9fafc] p-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-bold uppercase tracking-wide text-[#213d77]">
              Demo Availability — Class {selectedClass} ({quota})
            </span>
            <span className="font-semibold text-[#5a6577]">
              Click a date card to select journey date • Fictional data only
            </span>
          </div>

          {availabilityDates.length === 0 ? (
            <div className="rounded-[2px] border border-[#d5dbe5] bg-white px-3 py-2 text-[12px] font-medium text-[#5a6577]">
              No upcoming demo dates within the advance reservation window.
            </div>
          ) : (
            <div className="grid grid-cols-6 gap-2">
              {availabilityDates.map((entry) => {
                const isDateSelected = selectedDate === entry.date;
                return (
                  <button
                    key={entry.date}
                    type="button"
                    onClick={() => onSelectDate(entry)}
                    aria-pressed={isDateSelected}
                    className={`cursor-pointer rounded-[3px] border px-2 py-2 text-center transition-colors ${
                      isDateSelected
                        ? "border-[#fb792b] bg-[#fff5ee] shadow-[inset_0_0_0_1px_#fb792b]"
                        : "border-[#d5dbe5] bg-white hover:border-[#213d77]"
                    }`}
                  >
                    <div className="text-[11px] font-bold text-[#213d77]">
                      {formatShortDate(entry.date)}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-extrabold tracking-tight ${getStatusStyles(
                        entry.status
                      )}`}
                    >
                      {entry.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-semibold text-[#5a6577]">
                      ₹{entry.fare}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

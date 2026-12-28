"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { findStationByCode } from "@/data/stations";
import { buildTrainSearchUrl, formatDisplayDate } from "@/lib/searchParams";
import {
  addDaysToIso,
  filterAndSortTrains,
  searchDemoTrains,
  SORT_OPTIONS,
} from "@/services/trainSearchService";
import type { QuotaCode, SearchPreferences, TravelClassCode } from "@/types/search";
import type { BookableClassCode, SortOption, TrainFilterState } from "@/types/train";
import { TrainCard } from "./TrainCard";
import { TrainFilters } from "./TrainFilters";
import { TrainSearchBar } from "./TrainSearchBar";

interface TrainSearchResultsProps {
  from: string;
  to: string;
  date: string;
  travelClass: TravelClassCode;
  quota: QuotaCode;
  preferences: SearchPreferences;
  minDate: string;
  maxDate: string;
}

export function TrainSearchResults({
  from,
  to,
  date,
  travelClass,
  quota,
  preferences,
  minDate,
  maxDate,
}: TrainSearchResultsProps) {
  const router = useRouter();

  const initialFilters: TrainFilterState = {
    classes:
      travelClass !== "ALL" && travelClass !== "FC"
        ? [travelClass as BookableClassCode]
        : [],
    trainTypes: [],
    departureWindows: [],
    availableOnly: preferences.availableBerth,
  };

  const [filters, setFilters] = useState<TrainFilterState>(initialFilters);
  const [sortBy, setSortBy] = useState<SortOption>("DEPARTURE_ASC");

  const routeTrains = useMemo(() => searchDemoTrains(from, to), [from, to]);

  const visibleTrains = useMemo(
    () => filterAndSortTrains(routeTrains, filters, sortBy, date, quota),
    [routeTrains, filters, sortBy, date, quota]
  );

  const fromStation = findStationByCode(from);
  const toStation = findStationByCode(to);

  const prevDate = addDaysToIso(date, -1);
  const nextDate = addDaysToIso(date, 1);
  const canGoPrev = prevDate >= minDate;
  const canGoNext = nextDate <= maxDate;

  function navigateToDate(targetDate: string) {
    const nextUrl = buildTrainSearchUrl({
      from,
      to,
      date: targetDate,
      travelClass,
      quota,
      preferences,
    });
    router.push(nextUrl);
  }

  function resetFilters() {
    setFilters({
      classes: [],
      trainTypes: [],
      departureWindows: [],
      availableOnly: false,
    });
  }

  return (
    <div>
      {/* Compact search modification bar */}
      <TrainSearchBar
        from={from}
        to={to}
        date={date}
        travelClass={travelClass}
        quota={quota}
        preferences={preferences}
      />

      {/* Simulated data advisory notice */}
      <div className="mb-4 flex items-center justify-between gap-4 rounded-[3px] border border-[#fb792b]/60 bg-[#fff8f3] px-4 py-2 text-[12px] text-[#7c3508]">
        <div>
          <strong>Simulated Demonstration Data:</strong> Train numbers (90xxx),
          timings, seat availability, and fares shown below are fictional sample
          records. They are NOT live IRCTC availability or bookable tickets.
        </div>
        <span className="shrink-0 font-bold uppercase tracking-wide text-[#9a3412]">
          Demo Only
        </span>
      </div>

      {/* Unsupported route state (NO unrelated fallback trains) */}
      {routeTrains.length === 0 ? (
        <div className="portal-card px-6 py-10 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#d5dbe5] bg-[#f7f8fb] text-[20px] font-bold text-[#213d77]">
            !
          </div>
          <h2 className="m-0 text-[18px] font-bold text-[#213d77]">
            No demonstration train data available for this route.
          </h2>
          <p className="mx-auto mt-2 max-w-[540px] text-[13px] text-[#5a6577]">
            Currently supported sample corridors in RailBook Demo are{" "}
            <strong>NDLS → GZB</strong>, <strong>CDG → KPD</strong>, and{" "}
            <strong>KPD → CDG</strong>.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              href={buildTrainSearchUrl({
                from: "NDLS",
                to: "GZB",
                date,
                travelClass: "ALL",
                quota: "GENERAL",
                preferences: {
                  pwdConcession: false,
                  flexibleDate: false,
                  availableBerth: false,
                  railwayPassConcession: false,
                },
              })}
              className="portal-btn-primary h-[34px] px-5 text-[12px]"
            >
              Try NDLS → GZB
            </Link>
            <Link
              href={buildTrainSearchUrl({
                from: "CDG",
                to: "KPD",
                date,
                travelClass: "ALL",
                quota: "GENERAL",
                preferences: {
                  pwdConcession: false,
                  flexibleDate: false,
                  availableBerth: false,
                  railwayPassConcession: false,
                },
              })}
              className="portal-btn-outline h-[34px] px-5 text-[12px]"
            >
              Try CDG → KPD
            </Link>
            <Link
              href={buildTrainSearchUrl({
                from: "KPD",
                to: "CDG",
                date,
                travelClass: "ALL",
                quota: "GENERAL",
                preferences: {
                  pwdConcession: false,
                  flexibleDate: false,
                  availableBerth: false,
                  railwayPassConcession: false,
                },
              })}
              className="portal-btn-outline h-[34px] px-5 text-[12px]"
            >
              Try KPD → CDG
            </Link>
          </div>
        </div>
      ) : (
        /* Main two-column results layout (25% sidebar / 75% results) */
        <div className="grid grid-cols-[260px_1fr] items-start gap-4">
          {/* Left Refine Results Sidebar */}
          <TrainFilters
            filters={filters}
            onChange={setFilters}
            onReset={resetFilters}
          />

          {/* Right Results Column */}
          <section className="min-w-0">
            {/* Results Header Bar */}
            <div className="portal-card mb-3 flex items-center justify-between gap-4 border-[#b8c2d3] bg-white px-4 py-2.5">
              <div>
                <h2 className="m-0 text-[15px] font-bold text-[#1f2937]">
                  <span className="text-[#213d77]">{visibleTrains.length}</span>{" "}
                  Demo {visibleTrains.length === 1 ? "Train" : "Trains"} found for{" "}
                  <span className="text-[#213d77]">
                    {fromStation ? fromStation.name : from} →{" "}
                    {toStation ? toStation.name : to}
                  </span>
                </h2>
                <p className="m-0 text-[11px] font-semibold text-[#5a6577]">
                  Journey Date: {formatDisplayDate(date)} • Quota: {quota}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Sort dropdown */}
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="sort-trains"
                    className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wide text-[#5a6577]"
                  >
                    Sort By:
                  </label>
                  <select
                    id="sort-trains"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="portal-input h-[32px] w-[190px] py-1 text-[12px] font-semibold text-[#213d77]"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Previous / Next Day navigation */}
                <div className="flex items-center gap-1.5 border-l border-[#d5dbe5] pl-2.5">
                  <button
                    type="button"
                    disabled={!canGoPrev}
                    onClick={() => canGoPrev && navigateToDate(prevDate)}
                    className={`h-[32px] rounded-[3px] border px-2.5 text-[11px] font-bold transition-colors ${
                      canGoPrev
                        ? "cursor-pointer border-[#213d77] bg-white text-[#213d77] hover:bg-[#eef3fb]"
                        : "cursor-not-allowed border-[#d5dbe5] bg-[#f2f4f8] text-[#94a3b8]"
                    }`}
                  >
                    ‹ Previous Day
                  </button>
                  <button
                    type="button"
                    disabled={!canGoNext}
                    onClick={() => canGoNext && navigateToDate(nextDate)}
                    className={`h-[32px] rounded-[3px] border px-2.5 text-[11px] font-bold transition-colors ${
                      canGoNext
                        ? "cursor-pointer border-[#213d77] bg-white text-[#213d77] hover:bg-[#eef3fb]"
                        : "cursor-not-allowed border-[#d5dbe5] bg-[#f2f4f8] text-[#94a3b8]"
                    }`}
                  >
                    Next Day ›
                  </button>
                </div>
              </div>
            </div>

            {/* Train cards or empty filtered state */}
            {visibleTrains.length === 0 ? (
              <div className="portal-card px-6 py-8 text-center">
                <h3 className="m-0 text-[16px] font-bold text-[#213d77]">
                  No trains match your current filters.
                </h3>
                <p className="m-0 mt-1.5 text-[13px] text-[#5a6577]">
                  Try clearing one or more Journey Class, Train Type, Departure
                  Time, or Availability filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="portal-btn-primary mt-4 h-[34px] px-5 text-[12px]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleTrains.map((train) => (
                  <TrainCard
                    key={`${train.number}-${date}-${quota}`}
                    train={train}
                    journeyDate={date}
                    maxDate={maxDate}
                    quota={quota}
                    preferredClass={travelClass}
                    preferences={preferences}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

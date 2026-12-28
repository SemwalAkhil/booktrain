"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { QUOTA_OPTIONS, TRAVEL_CLASS_OPTIONS } from "@/data/searchOptions";
import {
  DEMO_DESTINATION_PRIORITY_CODES,
  DEMO_ORIGIN_PRIORITY_CODES,
  findStationByCode,
  formatStationLabel,
} from "@/data/stations";
import {
  buildTrainSearchUrl,
  formatDisplayDate,
  getMaxBookingIsoDate,
  getTodayIsoDate,
  isValidIsoDate,
  validateTrainSearch,
} from "@/lib/searchParams";
import type {
  QuotaCode,
  SearchPreferences,
  SearchValidationErrors,
  Station,
  TravelClassCode,
} from "@/types/search";
import { StationAutocomplete } from "./StationAutocomplete";

const DEFAULT_FROM = findStationByCode("NDLS")!;
const DEFAULT_TO = findStationByCode("GZB")!;

export function TrainSearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialFromStation =
    findStationByCode(searchParams.get("from")) ?? DEFAULT_FROM;
  const initialToStation =
    findStationByCode(searchParams.get("to")) ?? DEFAULT_TO;

  const [fromCode, setFromCode] = useState<string | null>(initialFromStation.code);
  const [fromText, setFromText] = useState<string>(
    formatStationLabel(initialFromStation)
  );

  const [toCode, setToCode] = useState<string | null>(initialToStation.code);
  const [toText, setToText] = useState<string>(
    formatStationLabel(initialToStation)
  );

  const [minDate] = useState<string>(() => getTodayIsoDate(new Date()));
  const [maxDate] = useState<string>(() => getMaxBookingIsoDate(new Date()));
  const [date, setDate] = useState<string>(() => {
    const paramDate = searchParams.get("date");
    if (paramDate && isValidIsoDate(paramDate)) return paramDate;
    return getTodayIsoDate(new Date());
  });

  const [travelClass, setTravelClass] = useState<TravelClassCode>(() => {
    const paramClass = searchParams.get("class")?.toUpperCase();
    return TRAVEL_CLASS_OPTIONS.some((c) => c.code === paramClass)
      ? (paramClass as TravelClassCode)
      : "ALL";
  });
  const [quota, setQuota] = useState<QuotaCode>(() => {
    const paramQuota = searchParams.get("quota")?.toUpperCase();
    return QUOTA_OPTIONS.some((q) => q.code === paramQuota)
      ? (paramQuota as QuotaCode)
      : "GENERAL";
  });
  const [preferences, setPreferences] = useState<SearchPreferences>(() => ({
    pwdConcession: searchParams.get("pwd") === "1",
    flexibleDate: searchParams.get("flex") === "1",
    availableBerth: searchParams.get("berth") === "1",
    railwayPassConcession: searchParams.get("pass") === "1",
  }));

  const [errors, setErrors] = useState<SearchValidationErrors>({});

  function handleFromTextChange(value: string) {
    setFromText(value);
    setFromCode(null);
    if (errors.from) setErrors((prev) => ({ ...prev, from: undefined }));
  }

  function handleSelectFrom(station: Station) {
    setFromCode(station.code);
    setFromText(formatStationLabel(station));
    setErrors((prev) => ({ ...prev, from: undefined, to: prev.to === "Origin and destination stations cannot be the same." ? undefined : prev.to }));
  }

  function handleToTextChange(value: string) {
    setToText(value);
    setToCode(null);
    if (errors.to) setErrors((prev) => ({ ...prev, to: undefined }));
  }

  function handleSelectTo(station: Station) {
    setToCode(station.code);
    setToText(formatStationLabel(station));
    setErrors((prev) => ({ ...prev, to: undefined }));
  }

  function handleSwapStations() {
    const prevFromCode = fromCode;
    const prevFromText = fromText;
    setFromCode(toCode);
    setFromText(toText);
    setToCode(prevFromCode);
    setToText(prevFromText);
    setErrors((prev) => ({ ...prev, from: undefined, to: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const now = new Date();
    const today = minDate || getTodayIsoDate(now);
    const max = maxDate || getMaxBookingIsoDate(now);

    const validationErrors = validateTrainSearch(
      { fromCode, fromText, toCode, toText, date },
      today,
      max
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const targetUrl = buildTrainSearchUrl({
      from: fromCode!,
      to: toCode!,
      date,
      travelClass,
      quota,
      preferences,
    });
    router.push(targetUrl);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="px-5 py-3.5">
      <div className="grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2.5">
        {/* From Station */}
        <StationAutocomplete
          id="from-station"
          name="from"
          label="From"
          placeholder="Search city, name, or code"
          textValue={fromText}
          selectedCode={fromCode}
          priorityCodes={DEMO_ORIGIN_PRIORITY_CODES}
          error={errors.from}
          onTextChange={handleFromTextChange}
          onSelectStation={handleSelectFrom}
        />

        {/* Journey Date */}
        <div>
          <label
            htmlFor="journey-date"
            className="mb-0.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
          >
            <span>DD/MM/YYYY *</span>
            {date && (
              <span className="font-mono text-[10px] font-semibold text-[#5a6577]">
                {formatDisplayDate(date)}
              </span>
            )}
          </label>
          <input
            id="journey-date"
            name="date"
            type="date"
            value={date}
            min={minDate || undefined}
            max={maxDate || undefined}
            aria-invalid={Boolean(errors.date)}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            className={`portal-input h-[34px] text-[12px] font-semibold text-[#213d77] ${
              errors.date ? "border-[#b91c1c] bg-[#fef2f2]" : ""
            }`}
          />
          {errors.date && (
            <p role="alert" className="m-0 mt-0.5 text-[11px] font-semibold text-[#b91c1c]">
              {errors.date}
            </p>
          )}
        </div>

        {/* To Station + Swap button row */}
        <div className="relative">
          <div className="flex items-start gap-1.5">
            <div className="min-w-0 flex-1">
              <StationAutocomplete
                id="to-station"
                name="to"
                label="To"
                placeholder="Search city, name, or code"
                textValue={toText}
                selectedCode={toCode}
                priorityCodes={DEMO_DESTINATION_PRIORITY_CODES}
                error={errors.to}
                onTextChange={handleToTextChange}
                onSelectStation={handleSelectTo}
              />
            </div>
            <button
              type="button"
              onClick={handleSwapStations}
              title="Swap origin and destination stations"
              aria-label="Swap origin and destination stations"
              className="mt-[18px] inline-flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-[#b8c2d3] bg-[#f7f8fb] text-[#213d77] transition-colors hover:border-[#213d77] hover:bg-[#eef3fb]"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m7 4-4 4 4 4" />
                <path d="M3 8h13" />
                <path d="m17 20 4-4-4-4" />
                <path d="M21 16H8" />
              </svg>
            </button>
          </div>
        </div>

        {/* Travel Class */}
        <div>
          <label
            htmlFor="travel-class"
            className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
          >
            Class
          </label>
          <select
            id="travel-class"
            name="class"
            value={travelClass}
            onChange={(e) => setTravelClass(e.target.value as TravelClassCode)}
            className="portal-input h-[34px] text-[12px] font-semibold text-[#213d77]"
          >
            {TRAVEL_CLASS_OPTIONS.map((cls) => (
              <option key={cls.code} value={cls.code}>
                {cls.label}
              </option>
            ))}
          </select>
        </div>

        {/* Quota */}
        <div>
          <label
            htmlFor="quota-select"
            className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
          >
            Quota
          </label>
          <select
            id="quota-select"
            name="quota"
            value={quota}
            onChange={(e) => setQuota(e.target.value as QuotaCode)}
            className="portal-input h-[34px] text-[12px] font-semibold text-[#213d77]"
          >
            {QUOTA_OPTIONS.map((q) => (
              <option key={q.code} value={q.code}>
                {q.label}
              </option>
            ))}
          </select>
        </div>

        {/* Compact demo status helper keeping two-column balance */}
        <div className="flex items-end">
          <div className="w-full rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-2.5 py-1.5 text-[11px] font-semibold leading-tight text-[#5a6577]">
            Type station name, city (e.g. Delhi), or code to select
          </div>
        </div>
      </div>

      {/* Compact concession & booking preference checkboxes */}
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#e5e9f0] pt-2.5 text-[12px] font-semibold text-[#213d77]">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="pwdConcession"
            checked={preferences.pwdConcession}
            onChange={(e) =>
              setPreferences((prev) => ({
                ...prev,
                pwdConcession: e.target.checked,
              }))
            }
            className="h-3.5 w-3.5 accent-[#213d77]"
          />
          <span>Person With Disability Concession</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="flexibleDate"
            checked={preferences.flexibleDate}
            onChange={(e) =>
              setPreferences((prev) => ({
                ...prev,
                flexibleDate: e.target.checked,
              }))
            }
            className="h-3.5 w-3.5 accent-[#213d77]"
          />
          <span>Flexible With Date</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="availableBerth"
            checked={preferences.availableBerth}
            onChange={(e) =>
              setPreferences((prev) => ({
                ...prev,
                availableBerth: e.target.checked,
              }))
            }
            className="h-3.5 w-3.5 accent-[#213d77]"
          />
          <span>Train with Available Berth</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="railwayPassConcession"
            checked={preferences.railwayPassConcession}
            onChange={(e) =>
              setPreferences((prev) => ({
                ...prev,
                railwayPassConcession: e.target.checked,
              }))
            }
            className="h-3.5 w-3.5 accent-[#213d77]"
          />
          <span>Railway Pass Concession</span>
        </label>
      </div>

      {/* Compact rectangular action row */}
      <div className="mt-3 flex items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          className="portal-btn-primary h-[36px] min-w-[140px] px-7 text-[13px] font-bold uppercase tracking-wide"
        >
          Search
        </button>
        <Link
          href="/my-bookings"
          className="portal-btn-navy h-[34px] px-4 text-[11px] uppercase tracking-wide"
        >
          View My Bookings
        </Link>
      </div>
    </form>
  );
}

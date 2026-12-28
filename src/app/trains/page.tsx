import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { TRAVEL_CLASS_OPTIONS } from "@/data/searchOptions";
import { findStationByCode, formatStationLabel } from "@/data/stations";
import {
  formatDisplayDate,
  getMaxBookingIsoDate,
  getTodayIsoDate,
  parseTrainSearchParams,
} from "@/lib/searchParams";
import { BOOKING_STEPS } from "@/lib/constants";

interface TrainsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function TrainsSearchSummary({ searchParams }: TrainsPageProps) {
  const raw = await searchParams;
  await connection();
  const now = new Date();
  const parsed = parseTrainSearchParams(
    raw,
    getTodayIsoDate(now),
    getMaxBookingIsoDate(now)
  );

  const fromStation = findStationByCode(parsed.from);
  const toStation = findStationByCode(parsed.to);
  const classOption = TRAVEL_CLASS_OPTIONS.find((c) => c.code === parsed.travelClass);

  const activePrefs = [
    parsed.preferences.pwdConcession && "Person With Disability Concession",
    parsed.preferences.flexibleDate && "Flexible With Date",
    parsed.preferences.availableBerth && "Train with Available Berth",
    parsed.preferences.railwayPassConcession && "Railway Pass Concession",
  ].filter(Boolean) as string[];

  return (
    <div className="portal-card mb-5 overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#213d77] px-5 py-3 text-white">
        <h1 className="m-0 text-[16px] font-bold tracking-wide">
          Train Search Request Received
        </h1>
        <span className="rounded-[2px] bg-[#fb792b] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
          Results in Next Phase
        </span>
      </div>

      <div className="p-5">
        {!parsed.hasAnyParam ? (
          <div className="border-l-4 border-[#213d77] bg-[#eef3fb] px-4 py-3 text-[13px] text-[#1f2937]">
            No search parameters were provided. Use the homepage{" "}
            <Link href="/" className="font-bold text-[#213d77] underline">
              Book Ticket
            </Link>{" "}
            form to submit a demo train search.
          </div>
        ) : !parsed.isValid ? (
          <div className="border-l-4 border-[#b91c1c] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#7f1d1d]">
            <p className="m-0 mb-1.5 font-bold">
              Some search parameters are invalid:
            </p>
            <ul className="m-0 list-disc pl-5">
              {Object.values(parsed.errors).map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-4">
            <div className="rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                From Station
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#213d77]">
                {fromStation ? formatStationLabel(fromStation) : parsed.from}
              </div>
            </div>

            <div className="rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                To Station
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#213d77]">
                {toStation ? formatStationLabel(toStation) : parsed.to}
              </div>
            </div>

            <div className="rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                Journey Date
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#213d77]">
                {parsed.date ? formatDisplayDate(parsed.date) : "-"}
              </div>
            </div>

            <div className="rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                Travel Class
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#213d77]">
                {classOption ? classOption.label : parsed.travelClass}
              </div>
            </div>

            <div className="rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                Quota
              </div>
              <div className="mt-0.5 text-[13px] font-bold text-[#213d77]">
                {parsed.quota}
              </div>
            </div>
          </div>
        )}

        {parsed.hasAnyParam && activePrefs.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#e5e9f0] pt-3">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
              Selected Preferences:
            </span>
            {activePrefs.map((pref) => (
              <span
                key={pref}
                className="rounded-[2px] border border-[#213d77] bg-[#eef3fb] px-2 py-0.5 text-[11px] font-bold text-[#213d77]"
              >
                {pref}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-[#e5e9f0] pt-3">
          <p className="m-0 text-[12px] text-[#5a6577]">
            URL query parameters are parsed and ready. Demo train listings and
            availability cards will be implemented in the next phase.
          </p>
          <Link href="/" className="portal-btn-primary h-[34px] px-5 text-[12px]">
            Modify Search
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TrainsPage({ searchParams }: TrainsPageProps) {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#d5dbe5] pb-2 text-[12px] text-[#5a6577]">
        <div>
          <Link href="/" className="font-semibold text-[#213d77] hover:underline">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-bold text-[#1f2937]">Train Search Results</span>
        </div>
        <span className="rounded-[2px] border border-[#d5dbe5] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#213d77]">
          Route: /trains
        </span>
      </div>

      {/* Booking progress strip */}
      <div className="portal-card mb-5 px-5 py-3">
        <div className="flex items-center justify-between gap-2">
          {BOOKING_STEPS.map((step, index) => {
            const isCurrent = step.key === "search";
            return (
              <div key={step.key} className="flex flex-1 items-center gap-2">
                <Link
                  href={step.href}
                  className={`flex items-center gap-2 whitespace-nowrap text-[12px] font-bold no-underline ${
                    isCurrent ? "text-[#fb792b]" : "text-[#5a6577]"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold ${
                      isCurrent
                        ? "border-[#fb792b] bg-[#fb792b] text-white"
                        : "border-[#b8c2d3] bg-white text-[#5a6577]"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span>{step.label}</span>
                </Link>
                {index < BOOKING_STEPS.length - 1 && (
                  <div className="h-[2px] flex-1 bg-[#d5dbe5]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Suspense
        fallback={
          <div className="portal-card p-6 text-[13px] font-semibold text-[#5a6577]">
            Reading search parameters…
          </div>
        }
      >
        <TrainsSearchSummary searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

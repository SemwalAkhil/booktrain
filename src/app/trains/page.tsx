import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BOOKING_STEPS } from "@/lib/constants";
import {
  getMaxBookingIsoDate,
  getTodayIsoDate,
  parseTrainSearchParams,
} from "@/lib/searchParams";
import { TrainSearchResults } from "@/features/search/TrainSearchResults";

interface TrainsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function TrainsResultsLoader({ searchParams }: TrainsPageProps) {
  const raw = await searchParams;
  await connection();
  const now = new Date();
  const minDate = getTodayIsoDate(now);
  const maxDate = getMaxBookingIsoDate(now);
  const parsed = parseTrainSearchParams(raw, minDate, maxDate);

  if (!parsed.hasAnyParam) {
    return (
      <div className="portal-card overflow-hidden border-[#b8c2d3]">
        <div className="border-b border-[#d5dbe5] bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold tracking-wide">
            Search Trains
          </h1>
        </div>
        <div className="p-6">
          <div className="mb-4 border-l-4 border-[#213d77] bg-[#eef3fb] px-4 py-3 text-[13px] text-[#1f2937]">
            No search parameters were provided. Please select origin, destination,
            and journey date on the homepage to view demonstration trains.
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="portal-btn-primary h-[34px] px-5 text-[12px]">
              Go to Book Ticket Form
            </Link>
            <Link
              href={`/trains?from=NDLS&to=GZB&date=${minDate}&class=ALL&quota=GENERAL`}
              className="portal-btn-outline h-[34px] px-4 text-[12px]"
            >
              Demo: NDLS → GZB
            </Link>
            <Link
              href={`/trains?from=CDG&to=KPD&date=${minDate}&class=ALL&quota=GENERAL`}
              className="portal-btn-outline h-[34px] px-4 text-[12px]"
            >
              Demo: CDG → KPD
            </Link>
            <Link
              href={`/trains?from=KPD&to=CDG&date=${minDate}&class=ALL&quota=GENERAL`}
              className="portal-btn-outline h-[34px] px-4 text-[12px]"
            >
              Demo: KPD → CDG
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!parsed.isValid || !parsed.from || !parsed.to || !parsed.date) {
    return (
      <div className="portal-card overflow-hidden border-[#b8c2d3]">
        <div className="border-b border-[#d5dbe5] bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold tracking-wide">
            Invalid Search Parameters
          </h1>
        </div>
        <div className="p-6">
          <div className="mb-4 border-l-4 border-[#b91c1c] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#7f1d1d]">
            <p className="m-0 mb-1.5 font-bold">
              We could not process this train search request:
            </p>
            <ul className="m-0 list-disc pl-5">
              {Object.values(parsed.errors).map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
          <Link href="/" className="portal-btn-primary h-[34px] px-5 text-[12px]">
            Return to Homepage Search
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TrainSearchResults
      from={parsed.from}
      to={parsed.to}
      date={parsed.date}
      travelClass={parsed.travelClass}
      quota={parsed.quota}
      preferences={parsed.preferences}
      minDate={minDate}
      maxDate={maxDate}
    />
  );
}

export default function TrainsPage({ searchParams }: TrainsPageProps) {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-4">
      {/* Breadcrumb navigation */}
      <div className="mb-3 flex items-center justify-between border-b border-[#d5dbe5] pb-2 text-[12px] text-[#5a6577]">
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

      {/* Existing five-stage booking progress indicator */}
      <div className="portal-card mb-4 px-5 py-2.5">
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
            Loading demonstration train search results…
          </div>
        }
      >
        <TrainsResultsLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

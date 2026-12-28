import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BOOKING_STEPS } from "@/lib/constants";
import { validateBookingParams } from "@/lib/bookingValidation";
import { getMaxBookingIsoDate, getTodayIsoDate } from "@/lib/searchParams";
import { ReviewJourneyClient } from "@/features/booking/ReviewJourneyClient";

interface ReviewPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function ReviewLoader({ searchParams }: ReviewPageProps) {
  const raw = await searchParams;
  await connection();
  const now = new Date();
  const validation = validateBookingParams(
    raw,
    getTodayIsoDate(now),
    getMaxBookingIsoDate(now)
  );

  if (!validation.hasBookingParams) {
    return (
      <div className="portal-card overflow-hidden border-[#b8c2d3]">
        <div className="bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            No Booking to Review
          </h1>
        </div>
        <div className="p-6">
          <div className="mb-4 border-l-4 border-[#213d77] bg-[#eef3fb] px-4 py-3 text-[13px] text-[#1f2937]">
            No journey selection was provided. Start by searching for a
            demonstration train and completing Passenger Details.
          </div>
          <Link href="/" className="portal-btn-primary h-[36px] px-6 text-[12px]">
            Go to Homepage Search
          </Link>
        </div>
      </div>
    );
  }

  if (!validation.isValid || !validation.booking) {
    return (
      <div className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            Invalid or Manipulated Booking URL
          </h1>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-2 font-bold">
            The server rejected these review parameters during validation:
          </p>
          <ul className="m-0 mb-4 list-disc pl-5">
            {validation.errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
          <Link href="/" className="portal-btn-navy h-[34px] px-5 text-[12px]">
            Return to Search
          </Link>
        </div>
      </div>
    );
  }

  const draftRefRaw = raw.draftRef;
  const draftRef = Array.isArray(draftRefRaw) ? draftRefRaw[0] : draftRefRaw;

  return <ReviewJourneyClient booking={validation.booking} draftRef={draftRef} />;
}

export default function ReviewPage({ searchParams }: ReviewPageProps) {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-4">
      {/* Breadcrumb */}
      <div className="mb-3 flex items-center justify-between border-b border-[#d5dbe5] pb-2 text-[12px] text-[#5a6577]">
        <div>
          <Link href="/" className="font-semibold text-[#213d77] hover:underline">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link
            href="/trains"
            className="font-semibold text-[#213d77] hover:underline"
          >
            Trains
          </Link>
          <span className="mx-2">/</span>
          <Link
            href="/booking/passengers"
            className="font-semibold text-[#213d77] hover:underline"
          >
            Passengers
          </Link>
          <span className="mx-2">/</span>
          <span className="font-bold text-[#1f2937]">Review Journey</span>
        </div>
        <span className="rounded-[2px] border border-[#d5dbe5] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#213d77]">
          Route: /booking/review
        </span>
      </div>

      {/* 5-stage booking progress indicator */}
      <div className="portal-card mb-4 px-5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {BOOKING_STEPS.map((step, index) => {
            const activeIndex = BOOKING_STEPS.findIndex(
              (s) => s.key === "review"
            );
            const isCurrent = step.key === "review";
            const isDone = index < activeIndex;
            return (
              <div key={step.key} className="flex flex-1 items-center gap-2">
                <Link
                  href={step.href}
                  className={`flex items-center gap-2 whitespace-nowrap text-[12px] font-bold no-underline ${
                    isCurrent
                      ? "text-[#fb792b]"
                      : isDone
                        ? "text-[#213d77]"
                        : "text-[#5a6577]"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold ${
                      isCurrent
                        ? "border-[#fb792b] bg-[#fb792b] text-white"
                        : isDone
                          ? "border-[#213d77] bg-[#213d77] text-white"
                          : "border-[#b8c2d3] bg-white text-[#5a6577]"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span>{step.label}</span>
                </Link>
                {index < BOOKING_STEPS.length - 1 && (
                  <div
                    className={`h-[2px] flex-1 ${
                      isDone ? "bg-[#213d77]" : "bg-[#d5dbe5]"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Suspense
        fallback={
          <div className="portal-card p-6 text-[13px] font-semibold text-[#5a6577]">
            Validating review journey details…
          </div>
        }
      >
        <ReviewLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

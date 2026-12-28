"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import {
  buildBookingQueryString,
  calculateBookingFareBreakdown,
} from "@/lib/bookingValidation";
import { buildTrainSearchUrl, formatDisplayDate } from "@/lib/searchParams";
import {
  addDaysToIso,
  formatDuration,
  formatShortDate,
  getTrainTypeLabel,
} from "@/services/trainSearchService";
import type {
  ContactDetails,
  GstDetails,
  Passenger,
  ReservationPreferences,
  ValidatedBookingContext,
} from "@/types/booking";
import type { TrainType } from "@/types/train";
import {
  BERTH_PREFERENCE_OPTIONS,
  GENDER_OPTIONS,
  validatePassengerDraft,
} from "./passengerValidation";

interface ReviewJourneyClientProps {
  booking: ValidatedBookingContext;
  draftRef?: string;
}

interface ServerReviewDraft {
  draftRef: string;
  journeyKey: string;
  passengers: Passenger[];
  contact: ContactDetails;
  gst: GstDetails;
  reservationPreferences: ReservationPreferences;
  updatedAt: string;
}

type ReviewDraftState =
  | { status: "loading" }
  | { status: "missing_ref" }
  | { status: "not_found"; message: string }
  | { status: "invalid"; message: string }
  | { status: "network_error"; message: string }
  | { status: "ready"; draft: ServerReviewDraft };

function getBerthLabel(code: string): string {
  return (
    BERTH_PREFERENCE_OPTIONS.find((opt) => opt.value === code)?.label ?? code
  );
}

function getGenderLabel(code: string): string {
  return GENDER_OPTIONS.find((opt) => opt.value === code)?.label ?? code;
}

export function ReviewJourneyClient({
  booking,
  draftRef,
}: ReviewJourneyClientProps) {
  const { user } = useDemoAuth();

  const expectedJourneyKey = `${booking.trainNumber}_${booking.fromCode}_${booking.toCode}_${booking.date}_${booking.classCode}_${booking.quota}`;
  const bookingQs = buildBookingQueryString({
    trainNumber: booking.trainNumber,
    from: booking.fromCode,
    to: booking.toCode,
    date: booking.date,
    travelClass: booking.classCode,
    quota: booking.quota,
    preferences: booking.searchPreferences,
  });

  const draftSuffix = draftRef
    ? `&draftRef=${encodeURIComponent(draftRef)}`
    : "";
  const backToPassengersUrl = `/booking/passengers?${bookingQs}${draftSuffix}`;
  const modifyJourneyUrl = buildTrainSearchUrl({
    from: booking.fromCode,
    to: booking.toCode,
    date: booking.date,
    travelClass: booking.classCode,
    quota: booking.quota,
    preferences: booking.searchPreferences,
  });
  const paymentUrl = `/booking/payment?${bookingQs}${draftSuffix}`;

  const [draftState, setDraftState] = useState<ReviewDraftState>(() =>
    draftRef ? { status: "loading" } : { status: "missing_ref" }
  );

  useEffect(() => {
    if (!draftRef) return;
    let cancelled = false;

    async function loadServerDraft() {
      try {
        const res = await fetch(
          `/api/demo-drafts?ref=${encodeURIComponent(draftRef!)}&view=review`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          ok: boolean;
          draft?: ServerReviewDraft;
          message?: string;
        };

        if (cancelled) return;

        if (res.status === 404) {
          setDraftState({
            status: "not_found",
            message:
              data.message ??
              "This draft reference was not found on the server (it may have expired after a server restart).",
          });
          return;
        }

        if (!res.ok || !data.ok || !data.draft) {
          setDraftState({
            status: "invalid",
            message: data.message ?? "Invalid server draft reference.",
          });
          return;
        }

        if (data.draft.journeyKey !== expectedJourneyKey) {
          setDraftState({
            status: "invalid",
            message:
              "This draft reference belongs to a different train, route, date, class, or quota.",
          });
          return;
        }

        setDraftState({ status: "ready", draft: data.draft });
      } catch {
        if (!cancelled) {
          setDraftState({
            status: "network_error",
            message:
              "Unable to reach the server to retrieve your booking draft. Please retry.",
          });
        }
      }
    }

    loadServerDraft();
    return () => {
      cancelled = true;
    };
  }, [draftRef, expectedJourneyKey]);

  const validation = useMemo(() => {
    if (draftState.status !== "ready") return null;
    return validatePassengerDraft(
      draftState.draft.passengers,
      draftState.draft.contact,
      draftState.draft.gst
    );
  }, [draftState]);

  const arrivalDateIso = addDaysToIso(booking.date, booking.arrivalDayOffset);

  // Enforce demo authentication (client-side demo UX only)
  if (!user) {
    return (
      <div className="portal-card overflow-hidden border-[#b8c2d3]">
        <div className="bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            Demo Login Required
          </h1>
        </div>
        <div className="p-6">
          <div className="mb-4 border-l-4 border-[#fb792b] bg-[#fff8f3] px-4 py-3 text-[13px] text-[#7c3508]">
            Please sign in using the simulated{" "}
            <strong>Continue as Demo User</strong> flow to review this booking.
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/login?${bookingQs}${draftSuffix}`}
              className="portal-btn-primary h-[36px] px-6 text-[13px] uppercase tracking-wide"
            >
              Go to Demo Login →
            </Link>
            <Link
              href={modifyJourneyUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              ← Modify Journey
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (draftState.status === "loading") {
    return (
      <div className="portal-card p-6 text-[13px] font-semibold text-[#5a6577]">
        Loading authoritative passenger draft from server…
      </div>
    );
  }

  if (draftState.status !== "ready") {
    const title =
      draftState.status === "missing_ref"
        ? "Missing Draft Reference"
        : draftState.status === "not_found"
          ? "Server Draft Not Found"
          : draftState.status === "network_error"
            ? "Network Error Loading Draft"
            : "Invalid Draft Reference";

    const description =
      draftState.status === "missing_ref"
        ? "No server-side draft reference was provided. Please save your passenger details on the Passenger Details step to continue."
        : draftState.message;

    return (
      <div className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            {title}
          </h1>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-3">{description}</p>
          <div className="flex items-center gap-3">
            <Link
              href={backToPassengersUrl}
              className="portal-btn-primary h-[36px] px-5 text-[12px]"
            >
              ← Back to Passenger Details
            </Link>
            <Link
              href={modifyJourneyUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              Modify Journey
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { draft } = draftState;

  if (validation && !validation.isValid) {
    return (
      <div className="portal-card overflow-hidden border-[#b91c1c]">
        <div className="bg-[#991b1b] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
            Incomplete or Invalid Passenger Details
          </h1>
        </div>
        <div className="bg-[#fef2f2] p-6 text-[13px] text-[#7f1d1d]">
          <p className="m-0 mb-3 font-semibold">
            You cannot proceed to payment until all required passenger, contact,
            and GST fields pass validation.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href={backToPassengersUrl}
              className="portal-btn-primary h-[36px] px-5 text-[12px]"
            >
              ← Fix in Passenger Details
            </Link>
            <Link
              href={modifyJourneyUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              Modify Journey
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fare = calculateBookingFareBreakdown(
    booking.unitFare,
    booking.classCode,
    draft.passengers.length,
    draft.reservationPreferences.travelInsuranceOpted,
    booking.trainType
  );

  const carriedSearchPrefs = [
    booking.searchPreferences.pwdConcession && "Person With Disability Concession",
    booking.searchPreferences.flexibleDate && "Flexible With Date",
    booking.searchPreferences.availableBerth && "Train with Available Berth",
    booking.searchPreferences.railwayPassConcession && "Railway Pass Concession",
  ].filter(Boolean) as string[];

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      {/* Left main review column */}
      <div className="space-y-4">
        {/* DEMO disclaimer banner */}
        <div className="rounded-[3px] border border-[#fb792b]/60 bg-[#fff8f3] px-4 py-2 text-[12px] text-[#7c3508]">
          <strong>DEMO / FICTIONAL DATA:</strong> Review your simulated booking
          carefully before proceeding. Loaded directly from server draft{" "}
          <span className="font-mono font-bold">{draft.draftRef}</span>. No real
          tickets are reserved and no real money is charged.
        </div>

        {/* A. Journey Details */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="flex items-center justify-between bg-[#213d77] px-4 py-2.5 text-white">
            <h1 className="m-0 text-[14px] font-bold uppercase tracking-wide">
              A. Journey Details
            </h1>
            <span
              className={`rounded-[2px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                booking.availabilityStatus === "AVAILABLE"
                  ? "bg-[#1b6e3c] text-white"
                  : "bg-[#d97706] text-white"
              }`}
            >
              {booking.availabilityLabel}
            </span>
          </div>

          <div className="p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#e5e9f0] pb-2.5">
              <div>
                <div className="text-[16px] font-bold text-[#213d77]">
                  {booking.trainName} ({booking.trainNumber})
                </div>
                <div className="text-[11px] font-semibold text-[#5a6577]">
                  {getTrainTypeLabel(booking.trainType as TrainType)} • Demo
                  Corridor
                </div>
              </div>
              <div className="text-right text-[12px]">
                <div className="font-bold text-[#213d77]">
                  {booking.className} ({booking.classCode})
                </div>
                <div className="text-[11px] font-semibold text-[#5a6577]">
                  Quota: {booking.quota}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
              <div>
                <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                  Departure
                </div>
                <div className="text-[18px] font-bold text-[#1f2937]">
                  {booking.departureTime}
                </div>
                <div className="text-[13px] font-bold text-[#213d77]">
                  {booking.fromName} ({booking.fromCode})
                </div>
                <div className="text-[11px] font-semibold text-[#5a6577]">
                  {formatShortDate(booking.date)} ({formatDisplayDate(booking.date)})
                </div>
              </div>

              <div className="min-w-[140px] text-center">
                <div className="text-[12px] font-bold text-[#1f2937]">
                  {formatDuration(booking.durationMinutes)}
                </div>
                <div className="my-1 h-[1px] bg-[#b8c2d3]" />
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                  Journey Date: {formatDisplayDate(booking.date)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                  Arrival
                </div>
                <div className="text-[18px] font-bold text-[#1f2937]">
                  {booking.arrivalTime}
                </div>
                <div className="text-[13px] font-bold text-[#213d77]">
                  {booking.toName} ({booking.toCode})
                </div>
                <div className="text-[11px] font-semibold text-[#5a6577]">
                  {formatShortDate(arrivalDateIso)}
                  {booking.arrivalDayOffset > 0 && (
                    <span className="ml-1 text-[#fb792b]">
                      (+{booking.arrivalDayOffset}{" "}
                      {booking.arrivalDayOffset === 1 ? "day" : "days"})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* B. Passenger Details */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#f7f8fb] px-4 py-2">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              B. Passenger Details ({draft.passengers.length})
            </h2>
            <span className="text-[11px] font-semibold text-[#5a6577]">
              Fictional Demo Records
            </span>
          </div>

          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-[#d5dbe5] bg-[#f9fafc] text-left text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
                <th className="px-4 py-2">#</th>
                <th className="px-4 py-2">Passenger Name</th>
                <th className="px-4 py-2">Age</th>
                <th className="px-4 py-2">Gender</th>
                <th className="px-4 py-2">Nationality</th>
                <th className="px-4 py-2">Berth Preference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef0f4]">
              {draft.passengers.map((pax, idx) => (
                <tr key={pax.id}>
                  <td className="px-4 py-2 font-mono text-[#5a6577]">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-2 font-bold text-[#213d77]">
                    {pax.name}
                  </td>
                  <td className="px-4 py-2 text-[#1f2937]">{pax.age} yrs</td>
                  <td className="px-4 py-2 text-[#1f2937]">
                    {getGenderLabel(pax.gender)}
                  </td>
                  <td className="px-4 py-2 text-[#1f2937]">
                    {pax.nationality}
                  </td>
                  <td className="px-4 py-2 font-semibold text-[#1f2937]">
                    {getBerthLabel(pax.berthPreference)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-4 border-t border-[#e5e9f0] bg-[#f7f8fb] px-4 py-2.5 text-[12px]">
            <div>
              <span className="font-bold text-[#5a6577]">Demo Email: </span>
              <span className="font-semibold text-[#1f2937]">
                {draft.contact.email}
              </span>
            </div>
            <div>
              <span className="font-bold text-[#5a6577]">Demo Mobile: </span>
              <span className="font-mono font-semibold text-[#1f2937]">
                {draft.contact.mobile}
              </span>
            </div>
          </div>
        </section>

        {/* C. Reservation Preferences & GST Details */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="border-b border-[#d5dbe5] bg-[#f7f8fb] px-4 py-2">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              C. Reservation Preferences & GST Details
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 text-[12px]">
            <div>
              <h3 className="m-0 mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
                Booking Preferences
              </h3>
              <ul className="m-0 list-disc space-y-1 pl-4 text-[#1f2937]">
                <li>
                  Auto Upgradation:{" "}
                  <strong>
                    {draft.reservationPreferences.autoUpgrade ? "Yes" : "No"}
                  </strong>
                </li>
                <li>
                  Book only if confirm berths allotted:{" "}
                  <strong>
                    {draft.reservationPreferences.bookOnlyIfConfirmBerths
                      ? "Yes"
                      : "No"}
                  </strong>
                </li>
                <li>
                  Simulated Travel Insurance:{" "}
                  <strong>
                    {draft.reservationPreferences.travelInsuranceOpted
                      ? "Opted (₹1 / pax)"
                      : "Not Opted"}
                  </strong>
                </li>
              </ul>

              {carriedSearchPrefs.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {carriedSearchPrefs.map((pref) => (
                    <span
                      key={pref}
                      className="rounded-[2px] border border-[#213d77]/30 bg-[#eef3fb] px-2 py-0.5 text-[10px] font-bold text-[#213d77]"
                    >
                      {pref}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-l border-[#e5e9f0] pl-4">
              <h3 className="m-0 mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5a6577]">
                GST Invoice Details (Demo)
              </h3>
              {draft.gst.enabled ? (
                <div className="space-y-1 text-[#1f2937]">
                  <div>
                    <span className="font-semibold text-[#5a6577]">GSTIN:</span>{" "}
                    <span className="font-mono font-bold text-[#213d77]">
                      {draft.gst.gstin}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#5a6577]">
                      Business Name:
                    </span>{" "}
                    <span className="font-bold">{draft.gst.businessName}</span>
                  </div>
                </div>
              ) : (
                <p className="m-0 text-[#5a6577]">
                  Not requested for this demo booking.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Navigation actions */}
        <div className="flex items-center justify-between border-t border-[#d5dbe5] pt-3">
          <div className="flex items-center gap-3">
            <Link
              href={backToPassengersUrl}
              className="portal-btn-outline h-[38px] px-5 text-[12px]"
            >
              ← Back to Passenger Details
            </Link>
            <Link
              href={modifyJourneyUrl}
              className="portal-btn-navy h-[38px] px-5 text-[12px]"
            >
              Modify Journey
            </Link>
          </div>

          <Link
            href={paymentUrl}
            className="portal-btn-primary h-[38px] px-7 text-[13px] font-bold uppercase tracking-wide"
          >
            Proceed to Payment →
          </Link>
        </div>
      </div>

      {/* Right sticky prominent Fare Breakdown */}
      <aside className="sticky top-[48px]">
        <div className="portal-card overflow-hidden border-[#213d77]">
          <div className="bg-[#213d77] px-4 py-2.5 text-white">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide">
              D. Fare Breakdown (Simulated)
            </h2>
          </div>

          <div className="p-4 text-[12px]">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-2 text-[#374151]">
                    Base Fare ({fare.passengerCount} × ₹{fare.unitBaseFare})
                  </td>
                  <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.baseFareTotal.toFixed(2)}
                  </td>
                </tr>
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-2 text-[#374151]">Reservation Charges</td>
                  <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.reservationCharge.toFixed(2)}
                  </td>
                </tr>
                {fare.superfastCharge > 0 && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-2 text-[#374151]">Superfast Charges</td>
                    <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.superfastCharge.toFixed(2)}
                    </td>
                  </tr>
                )}
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-2 text-[#374151]">
                    Convenience Fee (Demo)
                  </td>
                  <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.convenienceFee.toFixed(2)}
                  </td>
                </tr>
                {fare.isAcClass && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-2 text-[#374151]">
                      Simulated GST (5% AC)
                    </td>
                    <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.simulatedGst.toFixed(2)}
                    </td>
                  </tr>
                )}
                {fare.insuranceTotal > 0 && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-2 text-[#374151]">
                      Simulated Travel Insurance
                    </td>
                    <td className="py-2 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.insuranceTotal.toFixed(2)}
                    </td>
                  </tr>
                )}
                <tr className="border-t-2 border-[#213d77] font-bold">
                  <td className="pt-3 text-[13px] text-[#213d77]">
                    Final Payable Amount
                  </td>
                  <td className="pt-3 text-right font-mono text-[16px] text-[#213d77]">
                    ₹{fare.totalSimulatedFare.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-4 rounded-[2px] border border-[#d5dbe5] bg-[#f7f8fb] px-3 py-2 text-[11px] font-semibold leading-snug text-[#5a6577]">
              Recalculated authoritatively from the demo train dataset. Client-provided
              fare URL values are never trusted. No real payment is collected.
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

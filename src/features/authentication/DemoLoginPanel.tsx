"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import { buildBookingQueryString } from "@/lib/bookingValidation";
import { formatDisplayDate } from "@/lib/searchParams";
import { SAMPLE_DEMO_USER_PROFILE } from "@/types/auth";
import type { ValidatedBookingContext } from "@/types/booking";

interface DemoLoginPanelProps {
  hasBookingParams: boolean;
  isBookingValid: boolean;
  bookingErrors: string[];
  booking?: ValidatedBookingContext;
}

export function DemoLoginPanel({
  hasBookingParams,
  isBookingValid,
  bookingErrors,
  booking,
}: DemoLoginPanelProps) {
  const router = useRouter();
  const { user, loginAsDemoUser, logout } = useDemoAuth();

  const nextPassengersUrl = booking
    ? `/booking/passengers?${buildBookingQueryString({
        trainNumber: booking.trainNumber,
        from: booking.fromCode,
        to: booking.toCode,
        date: booking.date,
        travelClass: booking.classCode,
        quota: booking.quota,
        preferences: booking.searchPreferences,
      })}`
    : null;

  function handleContinueAsDemo() {
    loginAsDemoUser();
    if (nextPassengersUrl) {
      router.push(nextPassengersUrl);
    } else {
      router.push("/");
    }
  }

  return (
    <div className="mx-auto max-w-[1040px] px-6 py-6">
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center justify-between border-b border-[#d5dbe5] pb-2 text-[12px] text-[#5a6577]">
        <div>
          <Link href="/" className="font-semibold text-[#213d77] hover:underline">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-bold text-[#1f2937]">Demo Login</span>
        </div>
        <span className="rounded-[2px] border border-[#d5dbe5] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#213d77]">
          Simulated Authentication
        </span>
      </div>

      {/* Authoritative booking validation warning (if user arrived with manipulated/invalid URL) */}
      {hasBookingParams && !isBookingValid && (
        <div
          role="alert"
          className="portal-card mb-5 overflow-hidden border-[#b91c1c]"
        >
          <div className="bg-[#991b1b] px-5 py-2 text-[13px] font-bold uppercase tracking-wide text-white">
            Invalid Booking Request Rejected
          </div>
          <div className="bg-[#fef2f2] px-5 py-4 text-[13px] text-[#7f1d1d]">
            <p className="m-0 mb-2 font-semibold">
              The booking parameters in this URL could not be verified against
              the demonstration train dataset:
            </p>
            <ul className="m-0 mb-3 list-disc pl-5">
              {bookingErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
            <Link href="/" className="portal-btn-navy h-[32px] px-4 text-[12px]">
              Return to Search
            </Link>
          </div>
        </div>
      )}

      {/* Server-validated journey summary */}
      {booking && (
        <div className="portal-card mb-5 overflow-hidden border-[#213d77]">
          <div className="flex items-center justify-between bg-[#213d77] px-5 py-2.5 text-white">
            <span className="text-[13px] font-bold uppercase tracking-wide">
              Verified Demo Journey Selected
            </span>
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
          <div className="grid grid-cols-5 gap-3 bg-[#f7f8fb] px-5 py-3 text-[12px]">
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Train
              </div>
              <div className="font-bold text-[#213d77]">
                {booking.trainName} ({booking.trainNumber})
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Route
              </div>
              <div className="font-bold text-[#213d77]">
                {booking.fromCode} → {booking.toCode}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Journey Date
              </div>
              <div className="font-bold text-[#213d77]">
                {formatDisplayDate(booking.date)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Class / Quota
              </div>
              <div className="font-bold text-[#213d77]">
                {booking.classCode} / {booking.quota}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-[#5a6577]">
                Server Base Fare
              </div>
              <div className="font-mono font-bold text-[#1f2937]">
                ₹{booking.unitFare} / pax
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main two-column demo login card */}
      <div className="grid grid-cols-[1.25fr_0.9fr] gap-5">
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="border-b border-[#d5dbe5] bg-[#213d77] px-5 py-3 text-white">
            <h1 className="m-0 text-[16px] font-bold uppercase tracking-wide">
              Demonstration Login
            </h1>
          </div>

          <div className="p-6">
            <div className="mb-5 border-l-4 border-[#fb792b] bg-[#fff8f3] px-4 py-3 text-[13px] text-[#7c3508]">
              <strong>No Real Credentials Required:</strong> This is an
              independent railway reservation simulator. Never enter real IRCTC
              usernames, passwords, or OTPs here.
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="rounded-[3px] border border-[#1b6e3c]/40 bg-[#eef8f2] px-4 py-3 text-[13px] text-[#14532d]">
                  <p className="m-0 font-bold">
                    Signed in as {user.name} ({user.id})
                  </p>
                  <p className="m-0 mt-0.5 text-[12px]">
                    Simulated demo session active • Email: {user.email}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {nextPassengersUrl ? (
                    <Link
                      href={nextPassengersUrl}
                      className="portal-btn-primary h-[38px] px-6 text-[13px] uppercase tracking-wide"
                    >
                      Continue to Passenger Details →
                    </Link>
                  ) : (
                    <Link
                      href="/"
                      className="portal-btn-primary h-[38px] px-6 text-[13px] uppercase tracking-wide"
                    >
                      Search Demo Trains
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={logout}
                    className="portal-btn-outline h-[38px] cursor-pointer px-5 text-[12px]"
                  >
                    Logout Demo Session
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="m-0 text-[13px] text-[#374151]">
                  Click the button below to sign in instantly using the
                  fictional sample profile. Your selected train and journey
                  details are preserved automatically.
                </p>

                <button
                  type="button"
                  onClick={handleContinueAsDemo}
                  className="portal-btn-primary h-[42px] w-full cursor-pointer text-[14px] font-bold uppercase tracking-wide"
                >
                  Continue as Demo User
                </button>

                <div className="flex items-center justify-between border-t border-[#e5e9f0] pt-3 text-[12px] text-[#5a6577]">
                  <span>
                    Session stored locally in browser <code>sessionStorage</code>{" "}
                    only.
                  </span>
                  <Link
                    href={
                      booking
                        ? `/trains?from=${booking.fromCode}&to=${booking.toCode}&date=${booking.date}&class=${booking.classCode}&quota=${booking.quota}`
                        : "/"
                    }
                    className="font-bold text-[#213d77] underline hover:text-[#fb792b]"
                  >
                    ← Back to Search
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Fictional sample profile preview */}
        <aside className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="border-b border-[#d5dbe5] bg-[#f7f8fb] px-5 py-2.5">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              Sample Demo Profile
            </h2>
          </div>
          <div className="p-5 text-[12px]">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#5a6577]">
                    Demo User ID
                  </th>
                  <td className="py-2 font-mono font-bold text-[#213d77]">
                    {SAMPLE_DEMO_USER_PROFILE.id}
                  </td>
                </tr>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#5a6577]">
                    Name
                  </th>
                  <td className="py-2 font-semibold text-[#1f2937]">
                    {SAMPLE_DEMO_USER_PROFILE.name}
                  </td>
                </tr>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#5a6577]">
                    Email
                  </th>
                  <td className="py-2 text-[#1f2937]">
                    {SAMPLE_DEMO_USER_PROFILE.email}
                  </td>
                </tr>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#5a6577]">
                    Mobile
                  </th>
                  <td className="py-2 font-mono text-[#1f2937]">
                    {SAMPLE_DEMO_USER_PROFILE.mobile}
                  </td>
                </tr>
                <tr>
                  <th className="py-2 text-left font-bold text-[#5a6577]">
                    Account Type
                  </th>
                  <td className="py-2 font-bold text-[#1b6e3c]">
                    {SAMPLE_DEMO_USER_PROFILE.roleLabel}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </aside>
      </div>
    </div>
  );
}

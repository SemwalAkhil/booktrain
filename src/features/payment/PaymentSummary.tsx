import { formatDisplayDate } from "@/lib/searchParams";
import { formatDuration, formatShortDate } from "@/services/trainSearchService";
import type { FareBreakdown, ValidatedBookingContext } from "@/types/booking";

interface PaymentSummaryProps {
  booking: ValidatedBookingContext;
  fare: FareBreakdown;
}

export function PaymentSummary({ booking, fare }: PaymentSummaryProps) {
  return (
    <aside className="sticky top-[48px] space-y-4">
      <div className="portal-card overflow-hidden border-[#213d77]">
        <div className="bg-[#213d77] px-4 py-2.5 text-white">
          <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide">
            Booking & Fare Summary
          </h2>
        </div>

        <div className="p-4 text-[12px]">
          <div className="border-b border-[#e5e9f0] pb-2.5">
            <div className="font-bold text-[#213d77]">
              {booking.trainName} ({booking.trainNumber})
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#5a6577]">
              {booking.fromCode} → {booking.toCode} •{" "}
              {formatDuration(booking.durationMinutes)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#374151]">
              {formatShortDate(booking.date)} ({formatDisplayDate(booking.date)}) •{" "}
              <strong>{booking.classCode}</strong> • {booking.quota}
            </div>
            <div className="mt-1">
              <span
                className={`inline-block rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  booking.availabilityStatus === "AVAILABLE"
                    ? "bg-[#eef8f2] text-[#1b6e3c]"
                    : "bg-[#fff9eb] text-[#8a5a00]"
                }`}
              >
                {booking.availabilityLabel}
              </span>
              <span className="ml-2 text-[11px] font-semibold text-[#5a6577]">
                {fare.passengerCount}{" "}
                {fare.passengerCount === 1 ? "Passenger" : "Passengers"}
              </span>
            </div>
          </div>

          <table className="mt-2.5 w-full border-collapse">
            <tbody>
              <tr className="border-b border-[#eef0f4]">
                <td className="py-1.5 text-[#374151]">
                  Base Fare ({fare.passengerCount} × ₹{fare.unitBaseFare})
                </td>
                <td className="py-1.5 text-right font-mono font-semibold">
                  ₹{fare.baseFareTotal.toFixed(2)}
                </td>
              </tr>
              <tr className="border-b border-[#eef0f4]">
                <td className="py-1.5 text-[#374151]">Reservation Charges</td>
                <td className="py-1.5 text-right font-mono font-semibold">
                  ₹{fare.reservationCharge.toFixed(2)}
                </td>
              </tr>
              {fare.superfastCharge > 0 && (
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">Superfast Charges</td>
                  <td className="py-1.5 text-right font-mono font-semibold">
                    ₹{fare.superfastCharge.toFixed(2)}
                  </td>
                </tr>
              )}
              <tr className="border-b border-[#eef0f4]">
                <td className="py-1.5 text-[#374151]">Convenience Fee (Demo)</td>
                <td className="py-1.5 text-right font-mono font-semibold">
                  ₹{fare.convenienceFee.toFixed(2)}
                </td>
              </tr>
              {fare.isAcClass && (
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">Simulated GST (5% AC)</td>
                  <td className="py-1.5 text-right font-mono font-semibold">
                    ₹{fare.simulatedGst.toFixed(2)}
                  </td>
                </tr>
              )}
              {fare.insuranceTotal > 0 && (
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">
                    Simulated Travel Insurance
                  </td>
                  <td className="py-1.5 text-right font-mono font-semibold">
                    ₹{fare.insuranceTotal.toFixed(2)}
                  </td>
                </tr>
              )}
              <tr className="border-t-2 border-[#213d77] font-bold">
                <td className="pt-2.5 text-[13px] text-[#213d77]">
                  Final Amount (Simulated)
                </td>
                <td className="pt-2.5 text-right font-mono text-[16px] text-[#213d77]">
                  ₹{fare.totalSimulatedFare.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-3 rounded-[2px] border border-[#d5dbe5] bg-[#f7f8fb] px-2.5 py-2 text-[10px] font-semibold leading-snug text-[#5a6577]">
            Verified server-side before processing. Matches Review Journey total
            exactly. No real transaction occurs.
          </div>
        </div>
      </div>
    </aside>
  );
}

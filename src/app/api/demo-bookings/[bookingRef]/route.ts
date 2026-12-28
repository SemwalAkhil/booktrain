import { NextResponse } from "next/server";
import {
  getConfirmedBooking,
  isValidBookingRef,
} from "@/services/demoBookingStore";

export async function GET(
  _request: Request,
  context: { params: Promise<{ bookingRef: string }> }
) {
  const { bookingRef } = await context.params;
  const normalized = bookingRef.trim().toUpperCase();

  if (!isValidBookingRef(normalized)) {
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid booking reference format.",
      },
      { status: 400 }
    );
  }

  const record = getConfirmedBooking(normalized);
  if (!record) {
    return NextResponse.json(
      {
        ok: false,
        message: "Confirmed demo booking not found.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    booking: {
      bookingRef: record.bookingRef,
      pnr: record.pnr,
      transactionRef: record.transactionRef,
      paymentMethod: record.paymentMethod,
      paymentSubOption: record.paymentSubOption,
      status: record.status,
      createdAt: record.createdAt,
      journey: record.journey,
      passengers: record.passengers,
      contact: record.contact,
      gst: record.gst,
      reservationPreferences: record.reservationPreferences,
      fare: record.fare,
    },
  });
}

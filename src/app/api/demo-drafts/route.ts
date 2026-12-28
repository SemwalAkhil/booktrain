import { NextResponse } from "next/server";
import { validatePassengerDraft } from "@/features/booking/passengerValidation";
import { validateBookingParams } from "@/lib/bookingValidation";
import { getMaxBookingIsoDate, getTodayIsoDate } from "@/lib/searchParams";
import {
  generateDraftRef,
  getServerDraft,
  isValidDraftRef,
  makeJourneyKey,
  saveServerDraft,
} from "@/services/demoBookingStore";
import type {
  ContactDetails,
  GstDetails,
  Passenger,
  ReservationPreferences,
} from "@/types/booking";
import type { QuotaCode, SearchPreferences } from "@/types/search";
import type { BookableClassCode } from "@/types/train";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

interface DraftPostBody {
  draftRef?: string;
  booking?: {
    trainNumber?: string;
    from?: string;
    to?: string;
    date?: string;
    travelClass?: BookableClassCode;
    quota?: QuotaCode;
    preferences?: SearchPreferences;
  };
  draft?: {
    passengers?: Passenger[];
    contact?: ContactDetails;
    gst?: GstDetails;
    reservationPreferences?: ReservationPreferences;
  };
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  if (!isRecord(rawBody)) {
    return NextResponse.json(
      { ok: false, message: "Invalid draft payload." },
      { status: 400 }
    );
  }

  const body = rawBody as DraftPostBody;
  if (!isRecord(body.booking) || !isRecord(body.draft)) {
    return NextResponse.json(
      { ok: false, message: "Both booking context and passenger draft are required." },
      { status: 400 }
    );
  }

  // 1. Validate booking context authoritatively against DEMO_TRAINS.
  const now = new Date();
  const bookingValidation = validateBookingParams(
    {
      train: body.booking.trainNumber,
      from: body.booking.from,
      to: body.booking.to,
      date: body.booking.date,
      class: body.booking.travelClass,
      quota: body.booking.quota,
      pwd: body.booking.preferences?.pwdConcession ? "1" : undefined,
      flex: body.booking.preferences?.flexibleDate ? "1" : undefined,
      berth: body.booking.preferences?.availableBerth ? "1" : undefined,
      pass: body.booking.preferences?.railwayPassConcession ? "1" : undefined,
    },
    getTodayIsoDate(now),
    getMaxBookingIsoDate(now)
  );

  if (!bookingValidation.isValid || !bookingValidation.booking) {
    return NextResponse.json(
      {
        ok: false,
        message: "Booking context failed server-side validation.",
        errors: bookingValidation.errors,
      },
      { status: 422 }
    );
  }

  // 2. Validate passenger rows, contact details, and optional GST.
  const passengers = Array.isArray(body.draft.passengers)
    ? body.draft.passengers
    : [];
  const contact = body.draft.contact as ContactDetails;
  const gst = body.draft.gst as GstDetails;

  if (!contact || !gst) {
    return NextResponse.json(
      { ok: false, message: "Contact details and GST preference are required." },
      { status: 400 }
    );
  }

  const draftValidation = validatePassengerDraft(passengers, contact, gst);
  if (!draftValidation.isValid) {
    return NextResponse.json(
      {
        ok: false,
        message: "Passenger draft failed server-side validation.",
        errors: ["Please check all required passenger, contact, and GST fields."],
      },
      { status: 422 }
    );
  }

  const validatedBooking = bookingValidation.booking;
  const journeyKey = makeJourneyKey(validatedBooking);

  let targetDraftRef = generateDraftRef();
  let createdAt = now.toISOString();

  if (typeof body.draftRef === "string" && body.draftRef.trim()) {
    const requestedRef = body.draftRef.trim();
    if (!isValidDraftRef(requestedRef)) {
      return NextResponse.json(
        { ok: false, message: "Invalid draft reference format." },
        { status: 400 }
      );
    }
    const existing = getServerDraft(requestedRef);
    if (existing) {
      if (existing.journeyKey !== journeyKey) {
        return NextResponse.json(
          {
            ok: false,
            message:
              "Draft reference is bound to a different journey and cannot be reused.",
          },
          { status: 409 }
        );
      }
      targetDraftRef = existing.draftRef;
      createdAt = existing.createdAt;
    }
  }

  const reservationPreferences: ReservationPreferences = {
    autoUpgrade: Boolean(body.draft.reservationPreferences?.autoUpgrade),
    bookOnlyIfConfirmBerths: Boolean(
      body.draft.reservationPreferences?.bookOnlyIfConfirmBerths
    ),
    travelInsuranceOpted: Boolean(
      body.draft.reservationPreferences?.travelInsuranceOpted
    ),
  };

  saveServerDraft({
    draftRef: targetDraftRef,
    journeyKey,
    booking: validatedBooking,
    passengers,
    contact: {
      email: contact.email.trim(),
      mobile: contact.mobile.trim(),
    },
    gst: {
      enabled: Boolean(gst.enabled),
      gstin: gst.enabled ? gst.gstin.trim().toUpperCase() : "",
      businessName: gst.enabled ? gst.businessName.trim() : "",
    },
    reservationPreferences,
    createdAt,
    updatedAt: now.toISOString(),
  });

  return NextResponse.json({
    ok: true,
    draftRef: targetDraftRef,
    journeyKey,
    passengerCount: passengers.length,
    updatedAt: now.toISOString(),
  });
}

/**
 * Retrieves a server-side demo passenger draft by opaque `draftRef`.
 *
 * - `?view=payment` returns a MINIMAL payload (passenger count & insurance flag
 *   only) so the payment UI never receives contact or GST details.
 * - `?view=review` (default) returns the review summary fields.
 *
 * NOTE: Opaque references are NOT full authentication or authorization. This
 * endpoint is part of a local desktop demo backed by process-memory storage.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const draftRef = searchParams.get("ref")?.trim() ?? "";
  const view = searchParams.get("view")?.trim().toLowerCase() ?? "review";

  if (!draftRef || !isValidDraftRef(draftRef)) {
    return NextResponse.json(
      { ok: false, message: "Valid draft reference (ref) is required." },
      { status: 400 }
    );
  }

  const record = getServerDraft(draftRef);
  if (!record) {
    return NextResponse.json(
      { ok: false, message: "Demo booking draft not found." },
      { status: 404 }
    );
  }

  if (view === "payment") {
    return NextResponse.json({
      ok: true,
      draft: {
        draftRef: record.draftRef,
        journeyKey: record.journeyKey,
        passengerCount: record.passengers.length,
        travelInsuranceOpted: record.reservationPreferences.travelInsuranceOpted,
        updatedAt: record.updatedAt,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    draft: {
      draftRef: record.draftRef,
      journeyKey: record.journeyKey,
      passengers: record.passengers,
      contact: record.contact,
      gst: record.gst,
      reservationPreferences: record.reservationPreferences,
      updatedAt: record.updatedAt,
    },
  });
}

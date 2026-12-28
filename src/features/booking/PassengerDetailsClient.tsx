"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import {
  buildBookingQueryString,
  calculateBookingFareBreakdown,
} from "@/lib/bookingValidation";
import { formatDisplayDate } from "@/lib/searchParams";
import { formatDuration, formatShortDate } from "@/services/trainSearchService";
import {
  MAX_PASSENGERS,
  type ContactDetails,
  type GstDetails,
  type Passenger,
  type PassengerDraft,
  type ReservationPreferences,
  type ValidatedBookingContext,
} from "@/types/booking";
import {
  BERTH_PREFERENCE_OPTIONS,
  GENDER_OPTIONS,
  NATIONALITY_OPTIONS,
  validatePassengerDraft,
  type PassengerFormErrors,
} from "./passengerValidation";

const DRAFT_STORAGE_PREFIX = "railbook_pax_draft_v1_";

interface PassengerDetailsClientProps {
  booking: ValidatedBookingContext;
}

function createEmptyPassenger(index: number): Passenger {
  return {
    id: `pax-${index}`,
    name: "",
    age: "",
    gender: "MALE",
    nationality: "India",
    berthPreference: "NO_PREFERENCE",
  };
}

function loadSavedDraft(bookingKey: string): PassengerDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(
      `${DRAFT_STORAGE_PREFIX}${bookingKey}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PassengerDraft;
    if (
      parsed &&
      parsed.bookingKey === bookingKey &&
      Array.isArray(parsed.passengers) &&
      parsed.passengers.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function PassengerDetailsClient({
  booking,
}: PassengerDetailsClientProps) {
  const router = useRouter();
  const { user } = useDemoAuth();

  const bookingKey = `${booking.trainNumber}_${booking.fromCode}_${booking.toCode}_${booking.date}_${booking.classCode}_${booking.quota}`;
  const bookingQs = buildBookingQueryString({
    trainNumber: booking.trainNumber,
    from: booking.fromCode,
    to: booking.toCode,
    date: booking.date,
    travelClass: booking.classCode,
    quota: booking.quota,
    preferences: booking.searchPreferences,
  });

  const backToSearchUrl = `/trains?from=${encodeURIComponent(
    booking.fromCode
  )}&to=${encodeURIComponent(booking.toCode)}&date=${encodeURIComponent(
    booking.date
  )}&class=${encodeURIComponent(booking.classCode)}&quota=${encodeURIComponent(
    booking.quota
  )}`;

  const [passengers, setPassengers] = useState<Passenger[]>(() => {
    const draft = loadSavedDraft(bookingKey);
    return draft?.passengers ?? [createEmptyPassenger(1)];
  });

  const [contact, setContact] = useState<ContactDetails>(() => {
    const draft = loadSavedDraft(bookingKey);
    return (
      draft?.contact ?? {
        email: "demo.passenger@railbook.example",
        mobile: "9000012345",
      }
    );
  });

  const [gst, setGst] = useState<GstDetails>(() => {
    const draft = loadSavedDraft(bookingKey);
    return (
      draft?.gst ?? {
        enabled: false,
        gstin: "",
        businessName: "",
      }
    );
  });

  const [reservationPrefs, setReservationPrefs] =
    useState<ReservationPreferences>(() => {
      const draft = loadSavedDraft(bookingKey);
      return (
        draft?.reservationPreferences ?? {
          autoUpgrade: false,
          bookOnlyIfConfirmBerths: false,
          travelInsuranceOpted: false,
        }
      );
    });

  const [formErrors, setFormErrors] = useState<PassengerFormErrors>({
    passengers: {},
  });
  const [draftSavedNote, setDraftSavedNote] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);

  const fare = useMemo(
    () =>
      calculateBookingFareBreakdown(
        booking.unitFare,
        booking.classCode,
        passengers.length,
        reservationPrefs.travelInsuranceOpted,
        booking.trainType
      ),
    [
      booking.unitFare,
      booking.classCode,
      booking.trainType,
      passengers.length,
      reservationPrefs.travelInsuranceOpted,
    ]
  );

  function persistDraft(
    nextPassengers: Passenger[],
    nextContact: ContactDetails,
    nextGst: GstDetails,
    nextPrefs: ReservationPreferences
  ) {
    try {
      const draft: PassengerDraft = {
        bookingKey,
        passengers: nextPassengers,
        contact: nextContact,
        gst: nextGst,
        reservationPreferences: nextPrefs,
        updatedAt: new Date().toISOString(),
      };
      window.sessionStorage.setItem(
        `${DRAFT_STORAGE_PREFIX}${bookingKey}`,
        JSON.stringify(draft)
      );
      setDraftSavedNote("Draft saved locally for this demo session.");
    } catch {
      // ignore storage errors
    }
  }

  function handleUpdatePassenger(
    id: string,
    patch: Partial<Omit<Passenger, "id">>
  ) {
    const next = passengers.map((p) => (p.id === id ? { ...p, ...patch } : p));
    setPassengers(next);
    persistDraft(next, contact, gst, reservationPrefs);
    if (formErrors.passengers[id]) {
      setFormErrors((prev) => {
        const copy = { ...prev.passengers };
        delete copy[id];
        return { ...prev, passengers: copy };
      });
    }
  }

  function handleAddPassenger() {
    if (passengers.length >= MAX_PASSENGERS) return;
    const nextId = `pax-${Date.now()}-${passengers.length + 1}`;
    const next = [...passengers, { ...createEmptyPassenger(passengers.length + 1), id: nextId }];
    setPassengers(next);
    persistDraft(next, contact, gst, reservationPrefs);
  }

  function handleRemovePassenger(id: string) {
    if (passengers.length <= 1) return;
    const next = passengers.filter((p) => p.id !== id);
    setPassengers(next);
    persistDraft(next, contact, gst, reservationPrefs);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validatePassengerDraft(passengers, contact, gst);
    if (!result.isValid) {
      setFormErrors(result.errors);
      return;
    }

    setFormErrors({ passengers: {} });
    persistDraft(passengers, contact, gst, reservationPrefs);
    setIsSavingDraft(true);

    try {
      const existingRef =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem(`${DRAFT_STORAGE_PREFIX}ref_${bookingKey}`) ??
            undefined
          : undefined;

      const res = await fetch("/api/demo-drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftRef: existingRef,
          booking: {
            trainNumber: booking.trainNumber,
            from: booking.fromCode,
            to: booking.toCode,
            date: booking.date,
            travelClass: booking.classCode,
            quota: booking.quota,
            preferences: booking.searchPreferences,
          },
          draft: {
            passengers,
            contact,
            gst,
            reservationPreferences: reservationPrefs,
          },
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        draftRef?: string;
        message?: string;
      };

      if (!res.ok || !data.ok || !data.draftRef) {
        setFormErrors({
          passengers: {},
          general:
            data.message ??
            "Could not save passenger draft on the server. Please try again.",
        });
        return;
      }

      try {
        window.sessionStorage.setItem(
          `${DRAFT_STORAGE_PREFIX}ref_${bookingKey}`,
          data.draftRef
        );
      } catch {
        // ignore storage errors
      }

      router.push(
        `/booking/review?${bookingQs}&draftRef=${encodeURIComponent(data.draftRef)}`
      );
    } catch {
      setFormErrors({
        passengers: {},
        general:
          "Network error while saving passenger draft to the server. Please retry.",
      });
    } finally {
      setIsSavingDraft(false);
    }
  }

  // Enforce demo authentication before allowing passenger entry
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
            Please sign in using the simulated <strong>Continue as Demo User</strong>{" "}
            flow before entering passenger details. Your verified train selection
            is preserved.
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/login?${bookingQs}`}
              className="portal-btn-primary h-[36px] px-6 text-[13px] uppercase tracking-wide"
            >
              Go to Demo Login →
            </Link>
            <Link
              href={backToSearchUrl}
              className="portal-btn-outline h-[36px] px-4 text-[12px]"
            >
              ← Back to Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const carriedSearchPrefs = [
    booking.searchPreferences.pwdConcession && "Person With Disability Concession",
    booking.searchPreferences.flexibleDate && "Flexible With Date",
    booking.searchPreferences.availableBerth && "Train with Available Berth",
    booking.searchPreferences.railwayPassConcession && "Railway Pass Concession",
  ].filter(Boolean) as string[];

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      {/* Left main form column */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Simulated environment warning */}
        <div className="rounded-[3px] border border-[#fb792b]/60 bg-[#fff8f3] px-4 py-2 text-[12px] text-[#7c3508]">
          <strong>Simulated Environment Notice:</strong> Enter{" "}
          <strong>fictional demo passenger details only</strong>. Do not submit
          real personal identification, real phone numbers, or sensitive data.
          Signed in as <strong>{user.name}</strong> ({user.id}).
        </div>

        {/* General error */}
        {formErrors.general && (
          <div
            role="alert"
            className="rounded-[3px] border border-[#b91c1c] bg-[#fef2f2] px-4 py-2.5 text-[12px] font-semibold text-[#991b1b]"
          >
            {formErrors.general}
          </div>
        )}

        {/* Passenger Information Card */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#213d77] px-4 py-2.5 text-white">
            <h1 className="m-0 text-[14px] font-bold uppercase tracking-wide">
              Passenger Details ({passengers.length} / {MAX_PASSENGERS})
            </h1>
            <button
              type="button"
              onClick={handleAddPassenger}
              disabled={passengers.length >= MAX_PASSENGERS}
              className={`h-[28px] rounded-[2px] border px-3 text-[11px] font-bold uppercase tracking-wide ${
                passengers.length >= MAX_PASSENGERS
                  ? "cursor-not-allowed border-white/30 bg-white/10 text-white/60"
                  : "cursor-pointer border-[#fb792b] bg-[#fb792b] text-white hover:bg-[#e5671c]"
              }`}
            >
              + Add Passenger
            </button>
          </div>

          <div className="divide-y divide-[#e5e9f0] p-4">
            {passengers.map((pax, idx) => {
              const rowErr = formErrors.passengers[pax.id] ?? {};
              return (
                <div
                  key={pax.id}
                  className="py-3 first:pt-0 last:pb-0"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-wide text-[#213d77]">
                      Passenger {idx + 1}
                    </span>
                    {passengers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePassenger(pax.id)}
                        className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold text-[#b91c1c] hover:underline"
                      >
                        Remove Passenger
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-[1.8fr_0.65fr_0.9fr_0.9fr_1.1fr] gap-3">
                    <div>
                      <label
                        htmlFor={`pax-name-${pax.id}`}
                        className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                      >
                        Full Name *
                      </label>
                      <input
                        id={`pax-name-${pax.id}`}
                        type="text"
                        value={pax.name}
                        placeholder="Fictional name"
                        onChange={(e) =>
                          handleUpdatePassenger(pax.id, { name: e.target.value })
                        }
                        className={`portal-input h-[34px] text-[12px] ${
                          rowErr.name ? "border-[#b91c1c] bg-[#fef2f2]" : ""
                        }`}
                      />
                      {rowErr.name && (
                        <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                          {rowErr.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`pax-age-${pax.id}`}
                        className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                      >
                        Age *
                      </label>
                      <input
                        id={`pax-age-${pax.id}`}
                        type="number"
                        min={1}
                        max={120}
                        value={pax.age}
                        placeholder="Age"
                        onChange={(e) =>
                          handleUpdatePassenger(pax.id, { age: e.target.value })
                        }
                        className={`portal-input h-[34px] text-[12px] ${
                          rowErr.age ? "border-[#b91c1c] bg-[#fef2f2]" : ""
                        }`}
                      />
                      {rowErr.age && (
                        <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                          {rowErr.age}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`pax-gender-${pax.id}`}
                        className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                      >
                        Gender *
                      </label>
                      <select
                        id={`pax-gender-${pax.id}`}
                        value={pax.gender}
                        onChange={(e) =>
                          handleUpdatePassenger(pax.id, {
                            gender: e.target.value as Passenger["gender"],
                          })
                        }
                        className="portal-input h-[34px] text-[12px]"
                      >
                        {GENDER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`pax-nationality-${pax.id}`}
                        className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                      >
                        Nationality *
                      </label>
                      <select
                        id={`pax-nationality-${pax.id}`}
                        value={pax.nationality}
                        onChange={(e) =>
                          handleUpdatePassenger(pax.id, {
                            nationality: e.target.value,
                          })
                        }
                        className="portal-input h-[34px] text-[12px]"
                      >
                        {NATIONALITY_OPTIONS.map((nat) => (
                          <option key={nat} value={nat}>
                            {nat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`pax-berth-${pax.id}`}
                        className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                      >
                        Berth Preference
                      </label>
                      <select
                        id={`pax-berth-${pax.id}`}
                        value={pax.berthPreference}
                        onChange={(e) =>
                          handleUpdatePassenger(pax.id, {
                            berthPreference: e.target
                              .value as Passenger["berthPreference"],
                          })
                        }
                        className="portal-input h-[34px] text-[12px]"
                      >
                        {BERTH_PREFERENCE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact Details */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="border-b border-[#d5dbe5] bg-[#f7f8fb] px-4 py-2">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              Contact Details (Demo Only)
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 p-4">
            <div>
              <label
                htmlFor="contact-email"
                className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
              >
                Demo Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                value={contact.email}
                onChange={(e) => {
                  const next = { ...contact, email: e.target.value };
                  setContact(next);
                  persistDraft(passengers, next, gst, reservationPrefs);
                  if (formErrors.email)
                    setFormErrors((prev) => ({ ...prev, email: undefined }));
                }}
                className={`portal-input h-[34px] text-[12px] ${
                  formErrors.email ? "border-[#b91c1c] bg-[#fef2f2]" : ""
                }`}
              />
              {formErrors.email && (
                <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                  {formErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-mobile"
                className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
              >
                Demo Mobile Number *
              </label>
              <input
                id="contact-mobile"
                type="tel"
                maxLength={10}
                value={contact.mobile}
                onChange={(e) => {
                  const next = {
                    ...contact,
                    mobile: e.target.value.replace(/\D/g, ""),
                  };
                  setContact(next);
                  persistDraft(passengers, next, gst, reservationPrefs);
                  if (formErrors.mobile)
                    setFormErrors((prev) => ({ ...prev, mobile: undefined }));
                }}
                className={`portal-input h-[34px] text-[12px] ${
                  formErrors.mobile ? "border-[#b91c1c] bg-[#fef2f2]" : ""
                }`}
              />
              {formErrors.mobile && (
                <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                  {formErrors.mobile}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Additional Options: GST & Reservation Preferences */}
        <section className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="border-b border-[#d5dbe5] bg-[#f7f8fb] px-4 py-2">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              Additional Preferences & Optional Demo GST
            </h2>
          </div>

          <div className="space-y-3 p-4 text-[12px]">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#1f2937]">
                <input
                  type="checkbox"
                  checked={reservationPrefs.autoUpgrade}
                  onChange={(e) => {
                    const next = {
                      ...reservationPrefs,
                      autoUpgrade: e.target.checked,
                    };
                    setReservationPrefs(next);
                    persistDraft(passengers, contact, gst, next);
                  }}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>Consider for Auto Upgradation (Demo)</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#1f2937]">
                <input
                  type="checkbox"
                  checked={reservationPrefs.bookOnlyIfConfirmBerths}
                  onChange={(e) => {
                    const next = {
                      ...reservationPrefs,
                      bookOnlyIfConfirmBerths: e.target.checked,
                    };
                    setReservationPrefs(next);
                    persistDraft(passengers, contact, gst, next);
                  }}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>Book only if confirm berths are allotted</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#1f2937]">
                <input
                  type="checkbox"
                  checked={reservationPrefs.travelInsuranceOpted}
                  onChange={(e) => {
                    const next = {
                      ...reservationPrefs,
                      travelInsuranceOpted: e.target.checked,
                    };
                    setReservationPrefs(next);
                    persistDraft(passengers, contact, gst, next);
                  }}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>Add Simulated Travel Insurance (₹1 / passenger)</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#213d77]">
                <input
                  type="checkbox"
                  checked={gst.enabled}
                  onChange={(e) => {
                    const next = { ...gst, enabled: e.target.checked };
                    setGst(next);
                    persistDraft(passengers, contact, next, reservationPrefs);
                    if (!e.target.checked) {
                      setFormErrors((prev) => ({
                        ...prev,
                        gstin: undefined,
                        businessName: undefined,
                      }));
                    }
                  }}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>Include Optional Demo GST Invoice</span>
              </label>
            </div>

            {gst.enabled && (
              <div className="grid grid-cols-2 gap-4 border-t border-[#e5e9f0] pt-3">
                <div>
                  <label
                    htmlFor="gst-number"
                    className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                  >
                    Fictional GSTIN (15 characters) *
                  </label>
                  <input
                    id="gst-number"
                    type="text"
                    maxLength={15}
                    placeholder="e.g. 27ABCDE1234F1Z5"
                    value={gst.gstin}
                    onChange={(e) => {
                      const next = {
                        ...gst,
                        gstin: e.target.value.toUpperCase(),
                      };
                      setGst(next);
                      persistDraft(passengers, contact, next, reservationPrefs);
                    }}
                    className={`portal-input h-[34px] font-mono text-[12px] ${
                      formErrors.gstin ? "border-[#b91c1c] bg-[#fef2f2]" : ""
                    }`}
                  />
                  {formErrors.gstin && (
                    <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                      {formErrors.gstin}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="gst-business"
                    className="mb-0.5 block text-[11px] font-bold text-[#5a6577]"
                  >
                    Fictional Business Name *
                  </label>
                  <input
                    id="gst-business"
                    type="text"
                    placeholder="Demo Enterprise Pvt Ltd"
                    value={gst.businessName}
                    onChange={(e) => {
                      const next = { ...gst, businessName: e.target.value };
                      setGst(next);
                      persistDraft(passengers, contact, next, reservationPrefs);
                    }}
                    className={`portal-input h-[34px] text-[12px] ${
                      formErrors.businessName
                        ? "border-[#b91c1c] bg-[#fef2f2]"
                        : ""
                    }`}
                  />
                  {formErrors.businessName && (
                    <p role="alert" className="m-0 mt-0.5 text-[10px] font-semibold text-[#b91c1c]">
                      {formErrors.businessName}
                    </p>
                  )}
                </div>
              </div>
            )}

            {carriedSearchPrefs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#e5e9f0] pt-2.5 text-[11px]">
                <span className="font-bold uppercase tracking-wide text-[#5a6577]">
                  Carried from Search:
                </span>
                {carriedSearchPrefs.map((pref) => (
                  <span
                    key={pref}
                    className="rounded-[2px] border border-[#213d77]/30 bg-[#eef3fb] px-2 py-0.5 font-semibold text-[#213d77]"
                  >
                    {pref}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Action buttons */}
        <div className="flex items-center justify-between border-t border-[#d5dbe5] pt-3">
          <div className="flex items-center gap-3">
            <Link
              href={backToSearchUrl}
              className="portal-btn-outline h-[38px] px-5 text-[12px]"
            >
              ← Back to Search
            </Link>
            {draftSavedNote && (
              <span className="text-[11px] font-semibold text-[#1b6e3c]">
                {draftSavedNote}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSavingDraft}
            className="portal-btn-primary h-[38px] cursor-pointer px-7 text-[13px] font-bold uppercase tracking-wide disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSavingDraft ? "Saving Draft…" : "Continue to Review →"}
          </button>
        </div>
      </form>

      {/* Right sticky persistent journey & authoritative fare summary */}
      <aside className="sticky top-[48px] space-y-4">
        <div className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="bg-[#213d77] px-4 py-2.5 text-white">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide">
              Journey Summary
            </h2>
          </div>
          <div className="space-y-2 p-4 text-[12px]">
            <div>
              <div className="font-bold text-[#213d77]">
                {booking.trainName} ({booking.trainNumber})
              </div>
              <div className="text-[11px] font-semibold text-[#5a6577]">
                {formatDuration(booking.durationMinutes)} • {booking.quota}
              </div>
            </div>

            <div className="flex items-center justify-between border-y border-[#e5e9f0] py-2">
              <div>
                <div className="font-bold text-[#1f2937]">
                  {booking.departureTime}
                </div>
                <div className="text-[11px] font-semibold text-[#213d77]">
                  {booking.fromCode}
                </div>
              </div>
              <span className="font-bold text-[#fb792b]">→</span>
              <div className="text-right">
                <div className="font-bold text-[#1f2937]">
                  {booking.arrivalTime}
                </div>
                <div className="text-[11px] font-semibold text-[#213d77]">
                  {booking.toCode}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="font-semibold text-[#5a6577]">Date:</span>{" "}
                <strong className="text-[#1f2937]">
                  {formatDisplayDate(booking.date)}
                </strong>
                <div className="text-[10px] text-[#5a6577]">
                  {formatShortDate(booking.date)}
                </div>
              </div>
              <div>
                <span className="font-semibold text-[#5a6577]">Class:</span>{" "}
                <strong className="text-[#1f2937]">
                  {booking.classCode}
                </strong>
                <div className="text-[10px] text-[#5a6577]">
                  {booking.className}
                </div>
              </div>
            </div>

            <div className="pt-1">
              <span
                className={`inline-block rounded-[2px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                  booking.availabilityStatus === "AVAILABLE"
                    ? "bg-[#eef8f2] text-[#1b6e3c]"
                    : "bg-[#fff9eb] text-[#8a5a00]"
                }`}
              >
                Status: {booking.availabilityLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Authoritative Fare Summary */}
        <div className="portal-card overflow-hidden border-[#b8c2d3]">
          <div className="bg-[#f7f8fb] px-4 py-2.5 border-b border-[#d5dbe5]">
            <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
              Fare Summary (Simulated)
            </h2>
          </div>

          <div className="p-4 text-[12px]">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">
                    Ticket Base Fare ({fare.passengerCount} × ₹{fare.unitBaseFare})
                  </td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.baseFareTotal.toFixed(2)}
                  </td>
                </tr>
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">
                    Simulated Reservation Charge
                  </td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.reservationCharge.toFixed(2)}
                  </td>
                </tr>
                {fare.superfastCharge > 0 && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-1.5 text-[#374151]">
                      Simulated Superfast Charge
                    </td>
                    <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.superfastCharge.toFixed(2)}
                    </td>
                  </tr>
                )}
                <tr className="border-b border-[#eef0f4]">
                  <td className="py-1.5 text-[#374151]">
                    Simulated Convenience Fee
                  </td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                    ₹{fare.convenienceFee.toFixed(2)}
                  </td>
                </tr>
                {fare.isAcClass && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-1.5 text-[#374151]">
                      Simulated GST (5% AC Class)
                    </td>
                    <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.simulatedGst.toFixed(2)}
                    </td>
                  </tr>
                )}
                {fare.insuranceTotal > 0 && (
                  <tr className="border-b border-[#eef0f4]">
                    <td className="py-1.5 text-[#374151]">
                      Simulated Travel Insurance
                    </td>
                    <td className="py-1.5 text-right font-mono font-semibold text-[#1f2937]">
                      ₹{fare.insuranceTotal.toFixed(2)}
                    </td>
                  </tr>
                )}
                <tr className="border-t-2 border-[#213d77] font-bold">
                  <td className="pt-2.5 text-[13px] text-[#213d77]">
                    Total Simulated Fare
                  </td>
                  <td className="pt-2.5 text-right font-mono text-[15px] text-[#213d77]">
                    ₹{fare.totalSimulatedFare.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <p className="m-0 mt-3 rounded-[2px] bg-[#f7f8fb] px-2.5 py-1.5 text-[10px] font-semibold leading-tight text-[#5a6577]">
              Fares are authoritatively computed from the demo dataset on the
              server. No real money is ever charged.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

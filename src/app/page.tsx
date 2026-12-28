import Image from "next/image";
import Link from "next/link";

const SAMPLE_CLASSES = [
  "All Classes",
  "Anubhuti Class (EA)",
  "AC First Class (1A)",
  "Vistadome AC (EV)",
  "Exec. Chair Car (EC)",
  "AC 2 Tier (2A)",
  "First Class (FC)",
  "AC 3 Tier (3A)",
  "AC 3 Economy (3E)",
  "Sleeper (SL)",
  "Second Sitting (2S)",
  "AC Chair Car (CC)",
];

const SAMPLE_QUOTAS = [
  "GENERAL",
  "LADIES",
  "LOWER BERTH/SR.CITIZEN",
  "PERSON WITH DISABILITY",
  "DUTY PASS",
  "TATKAL",
  "PREMIUM TATKAL",
];

interface ServiceShortcut {
  id: string;
  label: string;
  href?: string;
  available: boolean;
  icon: React.ReactNode;
}

function ServiceIcon({ path }: { path: string }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const SERVICE_SHORTCUTS: ServiceShortcut[] = [
  {
    id: "trains",
    label: "TRAINS",
    href: "/trains",
    available: true,
    icon: (
      <ServiceIcon path="M6 3h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 6h12M8 17l-2 4m10-4 2 4M8.5 13h.01M15.5 13h.01" />
    ),
  },
  {
    id: "my-bookings",
    label: "MY BOOKINGS",
    href: "/my-bookings",
    available: true,
    icon: (
      <ServiceIcon path="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4V7zm8 1v8" />
    ),
  },
  {
    id: "demo-login",
    label: "DEMO LOGIN",
    href: "/login",
    available: true,
    icon: (
      <ServiceIcon path="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
    ),
  },
  {
    id: "flights",
    label: "FLIGHTS",
    available: false,
    icon: (
      <ServiceIcon path="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    ),
  },
  {
    id: "hotels",
    label: "HOTELS",
    available: false,
    icon: (
      <ServiceIcon path="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9h.01M9 13h.01M9 17h.01" />
    ),
  },
  {
    id: "e-catering",
    label: "E-CATERING",
    available: false,
    icon: (
      <ServiceIcon path="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    ),
  },
  {
    id: "bus",
    label: "BUS",
    available: false,
    icon: (
      <ServiceIcon path="M5 17a2 2 0 1 0 4 0m6 0a2 2 0 1 0 4 0M4 11h16M5 5h14a1 1 0 0 1 1 1v9H4V6a1 1 0 0 1 1-1z" />
    ),
  },
  {
    id: "holiday-packages",
    label: "HOLIDAY PACKAGES",
    available: false,
    icon: (
      <ServiceIcon path="M2 18h20M12 6a5 5 0 0 1 5 5v3H7v-3a5 5 0 0 1 5-5zm0-3v3M5 14h14" />
    ),
  },
  {
    id: "tourist-train",
    label: "TOURIST TRAIN",
    available: false,
    icon: (
      <ServiceIcon path="M4 16V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9M4 11h16M7 16l-2 4m12-4 2 4M8 7h.01M16 7h.01" />
    ),
  },
  {
    id: "hill-railways",
    label: "HILL RAILWAYS",
    available: false,
    icon: (
      <ServiceIcon path="m8 3 4 8 5-5 5 15H2L8 3z" />
    ),
  },
];

const HOLIDAY_CARDS = [
  {
    title: "Maharaja Heritage Rail",
    image: "/images/holiday-heritage.jpg",
    alt: "Classic maroon and cream luxury tourist train crossing a stone viaduct",
    summary:
      "Illustrative showcase of multi-day royal heritage circuits across historic palaces, forts, and sandstone cities. Presented for layout demonstration only.",
  },
  {
    title: "Hill Railways & Tea Trails",
    image: "/images/holiday-hills.jpg",
    alt: "Blue and cream mountain passenger train curving through tea plantations",
    summary:
      "Scenic narrow-gauge mountain rail showcase featuring terraced tea gardens, misty valleys, and classic hillside viaducts across northern and southern India.",
  },
  {
    title: "Coastal Express Getaways",
    image: "/images/holiday-coastal.jpg",
    alt: "Passenger express train running along palm-lined coastal railway track",
    summary:
      "Coastal rail tourism showcase highlighting palm-fringed shorelines, rocky bays, and relaxed ocean-side rail journeys along the western coast.",
  },
];

export default function HomePage() {
  return (
    <div className="w-full">
      {/* Photographic hero banner (~360px height) with left-aligned booking panel */}
      <section className="relative w-full min-h-[360px] overflow-hidden border-b border-[#d5dbe5] bg-[#1a3161]">
        <Image
          src="/images/hero-train.jpg"
          alt="Modern white and navy Indian passenger express train on an electrified railway viaduct"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center]"
        />

        {/* Readability overlay keeping train vivid on right while ensuring contrast for card and text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,31,66,0.52)_0%,rgba(15,31,66,0.22)_46%,rgba(15,31,66,0.48)_100%)]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-[540px_1fr] items-center gap-8 px-6 py-5">
          {/* Left compact traditional BOOK TICKET panel */}
          <div className="w-[540px] rounded-[3px] border border-[#b8c2d3] bg-white shadow-[0_4px_14px_rgba(12,24,48,0.22)]">
            {/* Compact header */}
            <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-white px-5 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#213d77] text-[11px] font-bold text-white"
                >
                  ✓
                </span>
                <h1 className="m-0 text-[18px] font-bold uppercase tracking-[0.04em] text-[#213d77]">
                  BOOK TICKET
                </h1>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5a6577]">
                Demo Reservation
              </span>
            </div>

            {/* Compact two-column desktop booking grid */}
            <form action="/trains" className="px-5 py-3.5">
              <div className="grid grid-cols-[1fr_1fr] gap-x-4 gap-y-2.5">
                {/* From Station */}
                <div>
                  <label
                    htmlFor="from-station"
                    className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    From
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#213d77]"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <input
                      id="from-station"
                      name="from"
                      type="text"
                      defaultValue="NEW DELHI - NDLS"
                      placeholder="From Station"
                      className="portal-input h-[34px] pl-8 text-[12px] font-semibold text-[#213d77]"
                    />
                  </div>
                </div>

                {/* Journey Date */}
                <div>
                  <label
                    htmlFor="journey-date"
                    className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    DD/MM/YYYY *
                  </label>
                  <input
                    id="journey-date"
                    name="date"
                    type="date"
                    defaultValue="2027-01-15"
                    className="portal-input h-[34px] text-[12px] font-semibold text-[#213d77]"
                  />
                </div>

                {/* To Station */}
                <div>
                  <label
                    htmlFor="to-station"
                    className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    To
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#213d77]"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <input
                      id="to-station"
                      name="to"
                      type="text"
                      defaultValue="MUMBAI CENTRAL - MMCT"
                      placeholder="To Station"
                      className="portal-input h-[34px] pl-8 text-[12px] font-semibold text-[#213d77]"
                    />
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
                    defaultValue="All Classes"
                    className="portal-input h-[34px] text-[12px] font-semibold text-[#213d77]"
                  >
                    {SAMPLE_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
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
                    defaultValue="GENERAL"
                    className="portal-input h-[34px] text-[12px] font-semibold text-[#213d77]"
                  >
                    {SAMPLE_QUOTAS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Station note box keeping two-column balance */}
                <div className="flex items-end">
                  <div className="w-full rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-2.5 py-1.5 text-[11px] font-semibold leading-tight text-[#5a6577]">
                    Sample UI inputs — train search logic is added in Phase 2B
                  </div>
                </div>
              </div>

              {/* Compact concession & booking preference checkboxes */}
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#e5e9f0] pt-2.5 text-[12px] font-semibold text-[#213d77]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="disability"
                    className="h-3.5 w-3.5 accent-[#213d77]"
                  />
                  <span>Person With Disability Concession</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="flexibleDate"
                    className="h-3.5 w-3.5 accent-[#213d77]"
                  />
                  <span>Flexible With Date</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="availableBerth"
                    className="h-3.5 w-3.5 accent-[#213d77]"
                  />
                  <span>Train with Available Berth</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="railwayPass"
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
          </div>

          {/* Right hero headline */}
          <div className="flex flex-col items-end justify-start self-start pt-2 text-right text-white">
            <h2 className="m-0 text-[34px] font-bold leading-tight tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
              RAILBOOK DEMO
            </h2>
            <p className="m-0 mt-1 text-[16px] font-semibold tracking-[0.04em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
              Safety &nbsp;|&nbsp; Security &nbsp;|&nbsp; Simulated Portal
            </p>
          </div>
        </div>
      </section>

      {/* Thin portal advisory strip */}
      <div className="border-b border-[#d5dbe5] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-3 px-6 py-2 text-[12px]">
          <span className="font-bold text-[#c62828]">Notice:</span>
          <span className="font-semibold text-[#1f2937]">
            This is an independent railway reservation simulator using fictional
            sample data. Do not enter real IRCTC credentials, OTPs, or payment
            information.
          </span>
        </div>
      </div>

      {/* Service shortcuts section */}
      <section className="w-full border-b border-[#d5dbe5] bg-white py-8">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="m-0 mb-7 text-center text-[22px] font-bold leading-snug text-[#1f2937]">
            Have you not found the right one?
            <br />
            Find a service suitable for you here.
          </h2>

          <div className="grid grid-cols-5 gap-x-6 gap-y-7">
            {SERVICE_SHORTCUTS.map((service) =>
              service.available && service.href ? (
                <Link
                  key={service.id}
                  href={service.href}
                  className="group flex flex-col items-center gap-2 text-center no-underline"
                >
                  <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#213d77] bg-white text-[#213d77] transition-colors group-hover:border-[#fb792b] group-hover:bg-[#fb792b] group-hover:text-white">
                    {service.icon}
                  </span>
                  <span className="text-[12px] font-bold uppercase tracking-wide text-[#213d77] group-hover:text-[#fb792b]">
                    {service.label}
                  </span>
                </Link>
              ) : (
                <div
                  key={service.id}
                  aria-disabled="true"
                  title={`${service.label} is not yet implemented in this demo`}
                  className="flex flex-col items-center gap-1.5 text-center opacity-70"
                >
                  <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#c9d2e0] bg-[#f7f8fb] text-[#6b7689]">
                    {service.icon}
                  </span>
                  <span className="text-[12px] font-bold uppercase tracking-wide text-[#4b5563]">
                    {service.label}
                  </span>
                  <span className="rounded-[2px] border border-[#d5dbe5] bg-[#f2f4f8] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#5a6577]">
                    Not Implemented
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Holidays / promotional three-column card section */}
      <section className="w-full bg-[#f2f4f8] py-8">
        <div className="mx-auto max-w-[1280px] px-6">
          <h2 className="m-0 mb-5 text-center text-[24px] font-bold uppercase tracking-wide text-[#1f2937]">
            HOLIDAYS
          </h2>

          <div className="grid grid-cols-3 gap-5">
            {HOLIDAY_CARDS.map((card) => (
              <article
                key={card.title}
                className="flex flex-col overflow-hidden rounded-[3px] border border-[#d5dbe5] bg-white"
              >
                <div className="relative h-[200px] w-full overflow-hidden border-b border-[#e5e9f0] bg-[#e5e9f0]">
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    sizes="(max-width: 1440px) 33vw, 410px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="m-0 mb-2 text-[16px] font-bold text-[#213d77]">
                    {card.title}
                  </h3>
                  <p className="m-0 mb-3 flex-1 text-[13px] leading-relaxed text-[#374151]">
                    {card.summary}
                  </p>
                  <div className="flex items-center justify-between border-t border-[#e5e9f0] pt-2.5 text-[11px]">
                    <span className="font-bold text-[#5a6577]">
                      Demo Showcase Only
                    </span>
                    <span className="rounded-[2px] border border-[#d5dbe5] bg-[#f7f8fb] px-2 py-0.5 font-bold uppercase tracking-wide text-[#5a6577]">
                      Not Implemented
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

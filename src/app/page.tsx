import Link from "next/link";
import { BOOKING_STEPS } from "@/lib/constants";

const SAMPLE_CLASSES = [
  "All Classes",
  "AC First Class (1A)",
  "AC 2 Tier (2A)",
  "AC 3 Tier (3A)",
  "AC 3 Economy (3E)",
  "Sleeper (SL)",
  "Second Sitting (2S)",
  "Chair Car (CC)",
];

const SAMPLE_QUOTAS = [
  "GENERAL",
  "LADIES",
  "LOWER BERTH/SR.CITIZEN",
  "TATKAL",
  "PREMIUM TATKAL",
];

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 640 240"
      className="h-auto w-full max-w-[560px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Distant skyline / hills */}
      <path
        d="M0 190 Q110 135 230 165 T470 150 T640 175 L640 240 L0 240 Z"
        fill="rgba(255,255,255,0.08)"
      />
      <path
        d="M0 205 Q160 170 320 192 T640 182 L640 240 L0 240 Z"
        fill="rgba(255,255,255,0.12)"
      />
      {/* Bridge pillars */}
      <rect x="70" y="182" width="14" height="58" fill="rgba(255,255,255,0.18)" />
      <rect x="210" y="182" width="14" height="58" fill="rgba(255,255,255,0.18)" />
      <rect x="350" y="182" width="14" height="58" fill="rgba(255,255,255,0.18)" />
      <rect x="490" y="182" width="14" height="58" fill="rgba(255,255,255,0.18)" />
      {/* Track bed */}
      <rect x="0" y="176" width="640" height="8" rx="1" fill="#fb792b" opacity="0.9" />
      <rect x="0" y="184" width="640" height="4" fill="rgba(255,255,255,0.35)" />

      {/* Stylized modern express train silhouette */}
      <g>
        {/* Rear coach */}
        <rect x="36" y="124" width="150" height="48" rx="4" fill="#ffffff" opacity="0.94" />
        <rect x="36" y="152" width="150" height="8" fill="#213d77" />
        <rect x="36" y="160" width="150" height="4" fill="#fb792b" />
        <rect x="52" y="133" width="22" height="14" rx="2" fill="#213d77" opacity="0.75" />
        <rect x="82" y="133" width="22" height="14" rx="2" fill="#213d77" opacity="0.75" />
        <rect x="112" y="133" width="22" height="14" rx="2" fill="#213d77" opacity="0.75" />
        <rect x="142" y="133" width="22" height="14" rx="2" fill="#213d77" opacity="0.75" />

        {/* Connector */}
        <rect x="186" y="132" width="10" height="36" fill="#182e5b" />

        {/* Middle coach */}
        <rect x="196" y="124" width="160" height="48" rx="4" fill="#ffffff" opacity="0.96" />
        <rect x="196" y="152" width="160" height="8" fill="#213d77" />
        <rect x="196" y="160" width="160" height="4" fill="#fb792b" />
        <rect x="212" y="133" width="24" height="14" rx="2" fill="#213d77" opacity="0.8" />
        <rect x="244" y="133" width="24" height="14" rx="2" fill="#213d77" opacity="0.8" />
        <rect x="276" y="133" width="24" height="14" rx="2" fill="#213d77" opacity="0.8" />
        <rect x="308" y="133" width="24" height="14" rx="2" fill="#213d77" opacity="0.8" />

        {/* Connector */}
        <rect x="356" y="132" width="10" height="36" fill="#182e5b" />

        {/* Lead locomotive */}
        <path
          d="M366 124 H512 C536 124 558 144 568 164 L568 172 H366 Z"
          fill="#ffffff"
        />
        <path
          d="M366 152 H561 L566 160 H366 Z"
          fill="#213d77"
        />
        <path
          d="M366 160 H566 L568 164 H366 Z"
          fill="#fb792b"
        />
        <path
          d="M492 131 H514 C526 131 536 138 542 146 H492 Z"
          fill="#213d77"
        />
        <rect x="382" y="133" width="26" height="14" rx="2" fill="#213d77" opacity="0.85" />
        <rect x="416" y="133" width="26" height="14" rx="2" fill="#213d77" opacity="0.85" />
        <rect x="450" y="133" width="26" height="14" rx="2" fill="#213d77" opacity="0.85" />
        {/* Headlight glow */}
        <circle cx="556" cy="154" r="4" fill="#ffe4b5" />
        <path
          d="M560 150 L632 138 L632 170 L560 158 Z"
          fill="rgba(255,228,181,0.18)"
        />

        {/* Wheels */}
        {[66, 92, 146, 170, 224, 250, 306, 330, 394, 420, 496, 524].map((x) => (
          <circle key={x} cx={x} cy="173" r="4.5" fill="#182e5b" stroke="#cbd5e1" strokeWidth="1" />
        ))}
      </g>
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="w-full">
      {/* Hero section modeled on traditional desktop railway portal */}
      <section className="relative w-full border-b border-[#d5dbe5] bg-[linear-gradient(120deg,#1a3161_0%,#213d77_52%,#2c5394_100%)]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-[540px_1fr] items-center gap-10 px-6 py-8">
          {/* Left classic Book Ticket card */}
          <div className="portal-card overflow-hidden border-[#b8c2d3] shadow-[0_8px_24px_rgba(12,24,48,0.28)]">
            {/* Top card header strip */}
            <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#213d77] px-5 py-2.5 text-white">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-[1px] bg-[#fb792b]" />
                <span className="text-[14px] font-bold uppercase tracking-wider">
                  Book Ticket
                </span>
              </div>
              <span className="rounded-[2px] bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Phase 1 Preview
              </span>
            </div>

            {/* Form layout structure (static foundation in Phase 1) */}
            <div className="bg-white p-5">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="from-station"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    From Station
                  </label>
                  <input
                    id="from-station"
                    type="text"
                    readOnly
                    defaultValue="NEW DELHI - NDLS"
                    className="portal-input bg-[#f9fafb]"
                    aria-describedby="phase1-search-note"
                  />
                </div>

                <div>
                  <label
                    htmlFor="journey-date"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    Journey Date
                  </label>
                  <input
                    id="journey-date"
                    type="text"
                    readOnly
                    defaultValue="15/01/2027"
                    className="portal-input bg-[#f9fafb]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="to-station"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    To Station
                  </label>
                  <input
                    id="to-station"
                    type="text"
                    readOnly
                    defaultValue="MUMBAI CENTRAL - MMCT"
                    className="portal-input bg-[#f9fafb]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="travel-class"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    Travel Class
                  </label>
                  <select
                    id="travel-class"
                    defaultValue="All Classes"
                    className="portal-input"
                  >
                    {SAMPLE_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="quota-select"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
                  >
                    Quota
                  </label>
                  <select
                    id="quota-select"
                    defaultValue="GENERAL"
                    className="portal-input"
                  >
                    {SAMPLE_QUOTAS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <div className="w-full rounded-[3px] border border-[#d5dbe5] bg-[#eef3fb] px-3 py-1.5 text-[11px] font-semibold text-[#213d77]">
                    Demo data only — search logic arrives in Phase 2
                  </div>
                </div>
              </div>

              {/* Traditional reservation preferences checkboxes */}
              <div className="mt-4 grid grid-cols-2 gap-y-2 border-t border-[#e5e9f0] pt-3 text-[12px] font-semibold text-[#213d77]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-3.5 w-3.5 accent-[#213d77]" />
                  <span>Person With Disability Concession</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-3.5 w-3.5 accent-[#213d77]" />
                  <span>Flexible With Date</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-3.5 w-3.5 accent-[#213d77]" />
                  <span>Train with Available Berth</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-3.5 w-3.5 accent-[#213d77]" />
                  <span>Railway Pass Concession</span>
                </label>
              </div>

              {/* Action row */}
              <div
                id="phase1-search-note"
                className="mt-4 flex items-center justify-between gap-3 border-t border-[#e5e9f0] pt-3.5"
              >
                <Link href="/trains" className="portal-btn-primary px-7">
                  Search Trains (Preview)
                </Link>
                <div className="flex items-center gap-2">
                  <Link href="/login" className="portal-btn-outline h-[34px] px-3 text-[12px]">
                    Sample Login
                  </Link>
                  <Link href="/my-bookings" className="portal-btn-navy h-[34px] px-3 text-[12px]">
                    My Bookings
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right hero messaging & illustration */}
          <div className="flex flex-col items-end text-right text-white">
            <span className="mb-2 inline-block rounded-[2px] border border-white/30 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#ffd7ba]">
              Independent Desktop Simulator
            </span>
            <h1 className="m-0 text-[34px] font-bold leading-tight tracking-tight text-white">
              RAILBOOK DEMO
            </h1>
            <p className="m-0 mt-1 text-[16px] font-semibold tracking-[0.04em] text-white/90">
              Independent &nbsp;|&nbsp; Interactive &nbsp;|&nbsp; Simulated Booking Flow
            </p>
            <p className="m-0 mt-3 max-w-[520px] text-[13px] leading-relaxed text-white/80">
              A desktop-first railway reservation portal simulator built for
              learning and UI prototyping. No real IRCTC credentials, payments,
              or travel reservations are processed here.
            </p>

            <div className="mt-5 w-full flex justify-end">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Portal announcement ticker strip */}
      <div className="border-b border-[#d5dbe5] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-6 py-2 text-[12px]">
          <span className="shrink-0 rounded-[2px] bg-[#213d77] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Notice
          </span>
          <p className="m-0 font-semibold text-[#1f2937]">
            Phase 1 Foundation is active: shared desktop shell, persistent
            disclaimer banner, Quicksand typography, design tokens, and planned
            route structure are ready for incremental development.
          </p>
        </div>
      </div>

      {/* Main content area */}
      <div className="mx-auto max-w-[1440px] px-6 py-6">
        {/* Booking workflow routes strip */}
        <section className="portal-card mb-6 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#f7f8fb] px-5 py-2.5">
            <h2 className="m-0 text-[14px] font-bold uppercase tracking-wide text-[#213d77]">
              Planned Reservation Workflow
            </h2>
            <span className="text-[11px] font-semibold text-[#5a6577]">
              Click any step to preview its route placeholder
            </span>
          </div>
          <div className="grid grid-cols-5 divide-x divide-[#e5e9f0]">
            {BOOKING_STEPS.map((step, index) => (
              <Link
                key={step.key}
                href={step.href}
                className="group flex flex-col gap-1.5 bg-white px-4 py-4 no-underline transition-colors hover:bg-[#eef3fb]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] bg-[#213d77] text-[11px] font-bold text-white group-hover:bg-[#fb792b]">
                    {index + 1}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#5a6577]">
                    {step.href}
                  </span>
                </div>
                <div className="mt-1 text-[13px] font-bold text-[#213d77]">
                  {step.label}
                </div>
                <div className="text-[11px] font-medium text-[#5a6577]">
                  Placeholder route ready
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Two-column portal information panels */}
        <div className="grid grid-cols-2 gap-6">
          <section className="portal-card p-5">
            <h2 className="m-0 mb-3 border-b border-[#e5e9f0] pb-2 text-[14px] font-bold uppercase tracking-wide text-[#213d77]">
              Transparency & Safety Commitments
            </h2>
            <ul className="m-0 list-disc space-y-1.5 pl-5 text-[13px] text-[#1f2937]">
              <li>
                Persistent warning banner remains visible above the header on
                every page and booking step.
              </li>
              <li>
                Never collects real IRCTC usernames, passwords, OTPs, payment
                credentials, or banking information.
              </li>
              <li>
                All generated PNRs, train schedules, availability, and tickets
                are fictional demo data.
              </li>
              <li>
                Independent project branding only — no official railway logos or
                affiliation claims.
              </li>
            </ul>
          </section>

          <section className="portal-card p-5">
            <h2 className="m-0 mb-3 border-b border-[#e5e9f0] pb-2 text-[14px] font-bold uppercase tracking-wide text-[#213d77]">
              Desktop Viewport & Scope Guidelines
            </h2>
            <table className="w-full border-collapse text-[12px]">
              <tbody>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="w-[42%] py-2 text-left font-bold text-[#213d77]">
                    Primary Reference
                  </th>
                  <td className="py-2 text-[#1f2937]">1920 × 1080 (Desktop)</td>
                </tr>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#213d77]">
                    Supported Desktop Sizes
                  </th>
                  <td className="py-2 text-[#1f2937]">1366 × 768 and 1536 × 864</td>
                </tr>
                <tr className="border-b border-[#e5e9f0]">
                  <th className="py-2 text-left font-bold text-[#213d77]">
                    Typography & Palette
                  </th>
                  <td className="py-2 text-[#1f2937]">
                    Quicksand 14px • #213D77 • #FB792B • #2C215D
                  </td>
                </tr>
                <tr>
                  <th className="py-2 text-left font-bold text-[#213d77]">
                    Initial Release Exclusions
                  </th>
                  <td className="py-2 text-[#1f2937]">
                    No mobile layout, PNR enquiry, or live train tracking
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}

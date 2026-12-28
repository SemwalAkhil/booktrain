"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  PRIMARY_NAV_ITEMS,
} from "@/lib/constants";
import { useDemoAuth } from "@/features/authentication/DemoAuthProvider";
import { HeaderClock } from "./HeaderClock";

function BrandMark() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] border border-[#213d77] bg-[#213d77] text-white">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="3"
          width="16"
          height="13"
          rx="2.5"
          stroke="white"
          strokeWidth="1.8"
        />
        <rect x="6.5" y="5.5" width="11" height="5" rx="1" fill="#FB792B" />
        <circle cx="8" cy="13.5" r="1.2" fill="white" />
        <circle cx="16" cy="13.5" r="1.2" fill="white" />
        <path
          d="M7 16L4.5 21M17 16L19.5 21M6 19H18"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function PortalHeader() {
  const pathname = usePathname();
  const { user, logout } = useDemoAuth();

  return (
    <header className="w-full border-b border-[#d5dbe5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      {/* Top utility & branding row */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-2.5">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <BrandMark />
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-[18px] font-bold tracking-tight text-[#213d77]">
                {BRAND_NAME}
              </span>
              <span className="rounded-[2px] border border-[#fb792b] bg-[#fff4ec] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#b54708]">
                Demo Simulator
              </span>
            </div>
            <p className="m-0 text-[11px] font-semibold text-[#5a6577]">
              {BRAND_TAGLINE}
            </p>
          </div>
        </Link>

        {/* Right utility controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border-r border-[#d5dbe5] pr-3 text-[11px] text-[#5a6577]">
            <span className="font-semibold uppercase tracking-wide">Local Time:</span>
            <HeaderClock />
          </div>

          <Link href="/my-bookings" className="portal-btn-outline h-[30px] px-3 text-[11px]">
            MY BOOKINGS
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span
                className="rounded-[3px] border border-[#1b6e3c]/40 bg-[#eef8f2] px-2.5 py-1 text-[11px] font-bold text-[#1b6e3c]"
                title={`Signed in as ${user.email} (${user.id})`}
              >
                Demo: {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="portal-btn-navy h-[30px] cursor-pointer px-3 text-[11px]"
              >
                LOGOUT
              </button>
            </div>
          ) : (
            <Link href="/login" className="portal-btn-navy h-[30px] px-4 text-[11px]">
              DEMO LOGIN
            </Link>
          )}

          <div
            className="flex h-10 items-center justify-center rounded-[3px] border border-[#d5dbe5] bg-[#f7f8fb] px-2.5 text-center leading-tight"
            title="Independent project badge — not an official railway authority"
          >
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#213d77]">
                Open Demo
              </div>
              <div className="text-[9px] font-semibold text-[#5a6577]">
                No Real Travel
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary navy navigation bar */}
      <nav
        aria-label="Primary portal navigation"
        className="w-full border-t border-[#182e5b] bg-[#213d77]"
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6">
          <ul className="m-0 flex list-none items-center p-0">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex h-[38px] items-center border-r border-white/10 px-4 text-[12px] font-bold tracking-[0.03em] no-underline transition-colors ${
                      isActive
                        ? "border-b-[3px] border-b-[#fb792b] bg-[#182e5b] text-white"
                        : "text-white/95 hover:bg-[#2d4f94] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-white/90">
            <span className="inline-block h-2 w-2 rounded-full bg-[#fb792b]" />
            <span>Simulated Environment • Fictional Data Only</span>
          </div>
        </div>
      </nav>
    </header>
  );
}

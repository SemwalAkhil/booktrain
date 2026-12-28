import { Suspense } from "react";
import Link from "next/link";
import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";
import { formatDisplayDate } from "@/lib/searchParams";

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  raw: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = raw[key];
  return Array.isArray(value) ? value[0] : value;
}

async function SelectedBookingSummary({ searchParams }: LoginPageProps) {
  const raw = await searchParams;
  const trainNumber = getParam(raw, "train");
  const trainName = getParam(raw, "trainName");
  const from = getParam(raw, "from");
  const to = getParam(raw, "to");
  const date = getParam(raw, "date");
  const travelClass = getParam(raw, "class");
  const quota = getParam(raw, "quota");
  const fare = getParam(raw, "fare");
  const status = getParam(raw, "status");

  if (!trainNumber || !from || !to) return null;

  return (
    <div className="mx-auto max-w-[1280px] px-6 pt-5">
      <div className="portal-card overflow-hidden border-[#213d77]">
        <div className="flex items-center justify-between bg-[#213d77] px-5 py-2.5 text-white">
          <span className="text-[13px] font-bold uppercase tracking-wide">
            Selected Demo Journey (Preserved from Search Results)
          </span>
          <span className="rounded-[2px] bg-[#fb792b] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Sample Handoff
          </span>
        </div>
        <div className="grid grid-cols-6 gap-3 bg-[#f7f8fb] px-5 py-3 text-[12px]">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Train</div>
            <div className="font-bold text-[#213d77]">
              {trainName ? `${trainName} (${trainNumber})` : trainNumber}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Route</div>
            <div className="font-bold text-[#213d77]">
              {from} → {to}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Date</div>
            <div className="font-bold text-[#213d77]">
              {date ? formatDisplayDate(date) : "-"}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Class / Quota</div>
            <div className="font-bold text-[#213d77]">
              {travelClass ?? "-"} / {quota ?? "-"}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Availability</div>
            <div className="font-bold text-[#1b6e3c]">{status ?? "-"}</div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-[#5a6577]">Demo Fare</div>
            <div className="font-mono font-bold text-[#1f2937]">
              {fare ? `₹${fare}` : "-"}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[#d5dbe5] bg-white px-5 py-2 text-[11px] text-[#5a6577]">
          <span>
            Sample login, passenger details, and simulated payment will be
            implemented in the next phase.
          </span>
          <Link
            href={`/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(
              to
            )}&date=${encodeURIComponent(date ?? "")}&class=${encodeURIComponent(
              travelClass ?? "ALL"
            )}&quota=${encodeURIComponent(quota ?? "GENERAL")}`}
            className="font-bold text-[#213d77] underline hover:text-[#fb792b]"
          >
            ← Back to Train Results
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div>
      <Suspense fallback={null}>
        <SelectedBookingSummary searchParams={searchParams} />
      </Suspense>
      <RoutePlaceholder
        title="Sample Demo Login"
        routePath="/login"
        phaseLabel="Planned: Next Phase"
        description="This route will provide a clearly labeled simulated login screen with a 'Continue as Demo User' option. No real IRCTC credentials, passwords, or OTPs will ever be collected."
        plannedItems={[
          "Prominent sample-only authentication warning",
          "One-click Continue as Demo User flow",
          "Optional fictional demo profile preview",
          "No real password storage or external auth",
          "Redirect back to booking workflow after login",
          "Demo session indicator in header",
        ]}
      />
    </div>
  );
}

import Link from "next/link";
import { BOOKING_STEPS } from "@/lib/constants";

interface RoutePlaceholderProps {
  title: string;
  routePath: string;
  phaseLabel: string;
  description: string;
  plannedItems: string[];
  activeStepKey?: (typeof BOOKING_STEPS)[number]["key"];
}

export function RoutePlaceholder({
  title,
  routePath,
  phaseLabel,
  description,
  plannedItems,
  activeStepKey,
}: RoutePlaceholderProps) {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-6">
      {/* Breadcrumb bar */}
      <div className="mb-4 flex items-center justify-between border-b border-[#d5dbe5] pb-2 text-[12px] text-[#5a6577]">
        <div>
          <Link href="/" className="font-semibold text-[#213d77] hover:underline">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-bold text-[#1f2937]">{title}</span>
        </div>
        <span className="rounded-[2px] border border-[#d5dbe5] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#213d77]">
          Route: {routePath}
        </span>
      </div>

      {/* Optional booking progress strip */}
      {activeStepKey && (
        <div className="portal-card mb-5 px-5 py-3">
          <div className="flex items-center justify-between gap-2">
            {BOOKING_STEPS.map((step, index) => {
              const activeIndex = BOOKING_STEPS.findIndex(
                (s) => s.key === activeStepKey
              );
              const isCurrent = step.key === activeStepKey;
              const isDone = index < activeIndex;

              return (
                <div key={step.key} className="flex flex-1 items-center gap-2">
                  <Link
                    href={step.href}
                    className={`flex items-center gap-2 whitespace-nowrap text-[12px] font-bold no-underline ${
                      isCurrent
                        ? "text-[#fb792b]"
                        : isDone
                          ? "text-[#213d77]"
                          : "text-[#5a6577]"
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold ${
                        isCurrent
                          ? "border-[#fb792b] bg-[#fb792b] text-white"
                          : isDone
                            ? "border-[#213d77] bg-[#213d77] text-white"
                            : "border-[#b8c2d3] bg-white text-[#5a6577]"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span>{step.label}</span>
                  </Link>
                  {index < BOOKING_STEPS.length - 1 && (
                    <div
                      className={`h-[2px] flex-1 ${
                        isDone ? "bg-[#213d77]" : "bg-[#d5dbe5]"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main placeholder card */}
      <div className="portal-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#213d77] px-5 py-3 text-white">
          <h1 className="m-0 text-[16px] font-bold tracking-wide">{title}</h1>
          <span className="rounded-[2px] bg-[#fb792b] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            {phaseLabel}
          </span>
        </div>

        <div className="p-6">
          <div className="mb-5 border-l-4 border-[#fb792b] bg-[#fff8f3] px-4 py-3 text-[13px] text-[#7c3508]">
            <strong>Foundation Placeholder:</strong> {description}
          </div>

          <h2 className="m-0 mb-2.5 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
            Planned functionality for this route
          </h2>
          <ul className="m-0 mb-6 grid list-disc grid-cols-2 gap-x-8 gap-y-1.5 pl-5 text-[13px] text-[#1f2937]">
            {plannedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="flex items-center gap-3 border-t border-[#d5dbe5] pt-4">
            <Link href="/" className="portal-btn-primary">
              Back to Homepage
            </Link>
            <Link href="/trains" className="portal-btn-outline">
              View Trains Route
            </Link>
            <Link href="/my-bookings" className="portal-btn-outline">
              View My Bookings Route
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

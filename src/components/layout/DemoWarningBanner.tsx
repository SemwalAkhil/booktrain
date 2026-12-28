import { DEMO_WARNING_TEXT } from "@/lib/constants";

export function DemoWarningBanner() {
  return (
    <div
      role="alert"
      data-testid="demo-warning-banner"
      className="sticky top-0 z-50 w-full border-b-2 border-[#fb792b] bg-[#8a1c1c] px-4 py-1.5 text-center text-white shadow-sm"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-2.5 text-[12px] font-bold tracking-[0.04em]">
        <span
          aria-hidden="true"
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-white/70 bg-[#fb792b] text-[10px] font-extrabold text-white"
        >
          !
        </span>
        <span>{DEMO_WARNING_TEXT}</span>
      </div>
    </div>
  );
}

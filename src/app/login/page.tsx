import { Suspense } from "react";
import { connection } from "next/server";
import { DemoLoginPanel } from "@/features/authentication/DemoLoginPanel";
import { validateBookingParams } from "@/lib/bookingValidation";
import { getMaxBookingIsoDate, getTodayIsoDate } from "@/lib/searchParams";

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function LoginContentLoader({ searchParams }: LoginPageProps) {
  const raw = await searchParams;
  await connection();
  const now = new Date();
  const validation = validateBookingParams(
    raw,
    getTodayIsoDate(now),
    getMaxBookingIsoDate(now)
  );

  return (
    <DemoLoginPanel
      hasBookingParams={validation.hasBookingParams}
      isBookingValid={validation.isValid}
      bookingErrors={validation.errors}
      booking={validation.booking}
    />
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1040px] px-6 py-8">
          <div className="portal-card p-6 text-[13px] font-semibold text-[#5a6577]">
            Loading demo login portal…
          </div>
        </div>
      }
    >
      <LoginContentLoader searchParams={searchParams} />
    </Suspense>
  );
}

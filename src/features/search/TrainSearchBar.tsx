import Link from "next/link";
import { TRAVEL_CLASS_OPTIONS } from "@/data/searchOptions";
import { findStationByCode, formatStationLabel } from "@/data/stations";
import { formatDisplayDate } from "@/lib/searchParams";
import { buildModifySearchUrl } from "@/services/trainSearchService";
import type { QuotaCode, SearchPreferences, TravelClassCode } from "@/types/search";

interface TrainSearchBarProps {
  from: string;
  to: string;
  date: string;
  travelClass: TravelClassCode;
  quota: QuotaCode;
  preferences: SearchPreferences;
}

export function TrainSearchBar({
  from,
  to,
  date,
  travelClass,
  quota,
  preferences,
}: TrainSearchBarProps) {
  const fromStation = findStationByCode(from);
  const toStation = findStationByCode(to);
  const classLabel =
    TRAVEL_CLASS_OPTIONS.find((c) => c.code === travelClass)?.label ?? travelClass;

  const modifyUrl = buildModifySearchUrl({
    from,
    to,
    date,
    travelClass,
    quota,
    preferences,
  });

  const activePrefs = [
    preferences.pwdConcession && "Divyaang / PwD Concession",
    preferences.flexibleDate && "Flexible With Date",
    preferences.availableBerth && "Available Berth Only",
    preferences.railwayPassConcession && "Railway Pass Concession",
  ].filter(Boolean) as string[];

  return (
    <div className="portal-card mb-4 overflow-hidden border-[#b8c2d3]">
      <div className="flex items-center justify-between gap-4 bg-[#213d77] px-4 py-2.5 text-white">
        <div className="grid flex-1 grid-cols-[1.2fr_auto_1.2fr_0.9fr_0.9fr_0.9fr] items-center gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              From Station
            </div>
            <div className="truncate text-[13px] font-bold">
              {fromStation ? formatStationLabel(fromStation) : from}
            </div>
          </div>

          <span
            aria-hidden="true"
            className="text-[14px] font-bold text-[#fb792b]"
          >
            →
          </span>

          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              To Station
            </div>
            <div className="truncate text-[13px] font-bold">
              {toStation ? formatStationLabel(toStation) : to}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              Journey Date
            </div>
            <div className="text-[13px] font-bold">{formatDisplayDate(date)}</div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              Travel Class
            </div>
            <div className="truncate text-[13px] font-bold">{classLabel}</div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
              Quota
            </div>
            <div className="truncate text-[13px] font-bold">{quota}</div>
          </div>
        </div>

        <Link
          href={modifyUrl}
          className="portal-btn-primary h-[34px] shrink-0 px-4 text-[12px] uppercase tracking-wide"
        >
          Modify Search
        </Link>
      </div>

      {activePrefs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#d5dbe5] bg-[#f7f8fb] px-4 py-1.5 text-[11px]">
          <span className="font-bold uppercase tracking-wide text-[#5a6577]">
            Preferences:
          </span>
          {activePrefs.map((label) => (
            <span
              key={label}
              className="rounded-[2px] border border-[#213d77]/30 bg-[#eef3fb] px-2 py-0.5 font-semibold text-[#213d77]"
            >
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

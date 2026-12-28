"use client";

import { FILTER_CLASS_OPTIONS, TRAIN_TYPE_OPTIONS } from "@/data/trains";
import { DEPARTURE_WINDOW_OPTIONS } from "@/services/trainSearchService";
import type {
  BookableClassCode,
  DepartureWindow,
  TrainFilterState,
  TrainType,
} from "@/types/train";

interface TrainFiltersProps {
  filters: TrainFilterState;
  onChange: (next: TrainFilterState) => void;
  onReset: () => void;
}

export function TrainFilters({ filters, onChange, onReset }: TrainFiltersProps) {
  function toggleClass(code: BookableClassCode) {
    const exists = filters.classes.includes(code);
    onChange({
      ...filters,
      classes: exists
        ? filters.classes.filter((c) => c !== code)
        : [...filters.classes, code],
    });
  }

  function toggleTrainType(code: TrainType) {
    const exists = filters.trainTypes.includes(code);
    onChange({
      ...filters,
      trainTypes: exists
        ? filters.trainTypes.filter((t) => t !== code)
        : [...filters.trainTypes, code],
    });
  }

  function toggleDepartureWindow(code: DepartureWindow) {
    const exists = filters.departureWindows.includes(code);
    onChange({
      ...filters,
      departureWindows: exists
        ? filters.departureWindows.filter((w) => w !== code)
        : [...filters.departureWindows, code],
    });
  }

  const activeFilterCount =
    filters.classes.length +
    filters.trainTypes.length +
    filters.departureWindows.length +
    (filters.availableOnly ? 1 : 0);

  return (
    <aside
      aria-label="Refine search results"
      className="portal-card overflow-hidden border-[#b8c2d3]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#f7f8fb] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="m-0 text-[13px] font-bold uppercase tracking-wide text-[#213d77]">
            Refine Results
          </h2>
          {activeFilterCount > 0 && (
            <span className="rounded-[2px] bg-[#213d77] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold text-[#fb792b] hover:underline"
        >
          Reset Filters
        </button>
      </div>

      <div className="divide-y divide-[#e5e9f0] text-[12px]">
        {/* Availability filter */}
        <div className="px-3.5 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 font-bold text-[#1b6e3c]">
            <input
              type="checkbox"
              checked={filters.availableOnly}
              onChange={(e) =>
                onChange({ ...filters, availableOnly: e.target.checked })
              }
              className="h-3.5 w-3.5 accent-[#1b6e3c]"
            />
            <span>Available trains only</span>
          </label>
          <p className="m-0 mt-0.5 pl-5 text-[10px] font-medium text-[#5a6577]">
            Shows trains with AVAILABLE or RAC status on selected date
          </p>
        </div>

        {/* Journey Class */}
        <div className="px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#213d77]">
              Journey Class
            </span>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    classes: FILTER_CLASS_OPTIONS.map((c) => c.code),
                  })
                }
                className="cursor-pointer border-0 bg-transparent p-0 text-[#213d77] hover:underline"
              >
                All
              </button>
              <span className="text-[#cbd5e1]">|</span>
              <button
                type="button"
                onClick={() => onChange({ ...filters, classes: [] })}
                className="cursor-pointer border-0 bg-transparent p-0 text-[#5a6577] hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            {FILTER_CLASS_OPTIONS.map((cls) => (
              <label
                key={cls.code}
                className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#1f2937]"
              >
                <input
                  type="checkbox"
                  checked={filters.classes.includes(cls.code)}
                  onChange={() => toggleClass(cls.code)}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>{cls.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Train Type */}
        <div className="px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#213d77]">
              Train Type
            </span>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    trainTypes: TRAIN_TYPE_OPTIONS.map((t) => t.code),
                  })
                }
                className="cursor-pointer border-0 bg-transparent p-0 text-[#213d77] hover:underline"
              >
                All
              </button>
              <span className="text-[#cbd5e1]">|</span>
              <button
                type="button"
                onClick={() => onChange({ ...filters, trainTypes: [] })}
                className="cursor-pointer border-0 bg-transparent p-0 text-[#5a6577] hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            {TRAIN_TYPE_OPTIONS.map((type) => (
              <label
                key={type.code}
                className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#1f2937]"
              >
                <input
                  type="checkbox"
                  checked={filters.trainTypes.includes(type.code)}
                  onChange={() => toggleTrainType(type.code)}
                  className="h-3.5 w-3.5 accent-[#213d77]"
                />
                <span>{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Departure Time */}
        <div className="px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#213d77]">
              Departure Time
            </span>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    departureWindows: DEPARTURE_WINDOW_OPTIONS.map((w) => w.code),
                  })
                }
                className="cursor-pointer border-0 bg-transparent p-0 text-[#213d77] hover:underline"
              >
                All
              </button>
              <span className="text-[#cbd5e1]">|</span>
              <button
                type="button"
                onClick={() => onChange({ ...filters, departureWindows: [] })}
                className="cursor-pointer border-0 bg-transparent p-0 text-[#5a6577] hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DEPARTURE_WINDOW_OPTIONS.map((win) => {
              const checked = filters.departureWindows.includes(win.code);
              return (
                <button
                  key={win.code}
                  type="button"
                  onClick={() => toggleDepartureWindow(win.code)}
                  aria-pressed={checked}
                  className={`cursor-pointer rounded-[3px] border px-2 py-1.5 text-left transition-colors ${
                    checked
                      ? "border-[#213d77] bg-[#213d77] text-white"
                      : "border-[#d5dbe5] bg-white text-[#1f2937] hover:bg-[#eef3fb]"
                  }`}
                >
                  <div className="text-[10px] font-bold leading-tight">
                    {win.label}
                  </div>
                  <div
                    className={`font-mono text-[10px] ${
                      checked ? "text-white/85" : "text-[#5a6577]"
                    }`}
                  >
                    {win.range}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}

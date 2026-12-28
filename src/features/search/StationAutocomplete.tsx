"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatStationLabel, searchStations } from "@/data/stations";
import type { Station } from "@/types/search";

interface StationAutocompleteProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  textValue: string;
  selectedCode: string | null;
  priorityCodes?: readonly string[];
  error?: string;
  onTextChange: (value: string) => void;
  onSelectStation: (station: Station) => void;
}

export function StationAutocomplete({
  id,
  name,
  label,
  placeholder,
  textValue,
  selectedCode,
  priorityCodes,
  error,
  onTextChange,
  onSelectStation,
}: StationAutocompleteProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const suggestions = useMemo(() => {
    // When a station is already selected and the user opens the dropdown, show
    // prioritized demo stations first instead of filtering down to the single value.
    const query = selectedCode ? "" : textValue;
    return searchStations(query, 8, priorityCodes);
  }, [textValue, selectedCode, priorityCodes]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function commitSelection(station: Station) {
    onSelectStation(station);
    setIsOpen(false);
    setHighlightedIndex(0);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setIsOpen(true);
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev - 1 < 0 ? suggestions.length - 1 : prev - 1
        );
      }
    } else if (event.key === "Enter") {
      if (isOpen && suggestions[highlightedIndex]) {
        event.preventDefault();
        commitSelection(suggestions[highlightedIndex]);
      }
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  const activeDescendantId =
    isOpen && suggestions[highlightedIndex]
      ? `${listboxId}-option-${suggestions[highlightedIndex].code}`
      : undefined;

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-0.5 block text-[11px] font-bold uppercase tracking-wide text-[#213d77]"
      >
        {label}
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
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          aria-invalid={Boolean(error)}
          autoComplete="off"
          value={textValue}
          placeholder={placeholder}
          onFocus={() => {
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onChange={(e) => {
            onTextChange(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={`portal-input h-[34px] pl-8 pr-12 text-[12px] font-semibold text-[#213d77] ${
            error ? "border-[#b91c1c] bg-[#fef2f2]" : ""
          }`}
        />

        {selectedCode && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-[2px] bg-[#eef3fb] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#213d77]"
          >
            {selectedCode}
          </span>
        )}
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+2px)] z-30 m-0 max-h-[220px] list-none overflow-y-auto rounded-[3px] border border-[#b8c2d3] bg-white p-0 shadow-[0_6px_16px_rgba(12,24,48,0.18)]"
        >
          {suggestions.length === 0 ? (
            <li className="px-3 py-2 text-[12px] font-medium text-[#5a6577]">
              No matching stations found.
            </li>
          ) : (
            suggestions.map((station, index) => {
              const isHighlighted = index === highlightedIndex;
              const isSelected = station.code === selectedCode;
              return (
                <li
                  key={station.code}
                  id={`${listboxId}-option-${station.code}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSelection(station);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-2 border-b border-[#f0f2f6] px-3 py-1.5 text-[12px] last:border-b-0 ${
                    isHighlighted
                      ? "bg-[#eef3fb] text-[#213d77]"
                      : "bg-white text-[#1f2937]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#213d77]">
                      {formatStationLabel(station)}
                    </div>
                    <div className="truncate text-[11px] font-medium text-[#5a6577]">
                      {station.city}, {station.state}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-[2px] border border-[#d5dbe5] bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#213d77]">
                    {station.code}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      )}

      {error && (
        <p role="alert" className="m-0 mt-0.5 text-[11px] font-semibold text-[#b91c1c]">
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

function formatPortalTimestamp(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${day}-${month}-${year} [${hours}:${minutes}:${seconds}]`;
}

export function HeaderClock() {
  const [label, setLabel] = useState<string>("-- --- ---- [--:--:--]");

  useEffect(() => {
    const update = () => setLabel(formatPortalTimestamp(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="font-mono text-[11px] font-semibold tracking-tight text-[#213d77] tabular-nums">
      {label}
    </span>
  );
}

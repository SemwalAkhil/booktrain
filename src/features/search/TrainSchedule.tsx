import type { TrainStop } from "@/types/train";

interface TrainScheduleProps {
  trainNumber: string;
  trainName: string;
  stops: readonly TrainStop[];
}

export function TrainSchedule({ trainNumber, trainName, stops }: TrainScheduleProps) {
  return (
    <div className="mt-3 overflow-hidden rounded-[3px] border border-[#d5dbe5] bg-white">
      <div className="flex items-center justify-between border-b border-[#d5dbe5] bg-[#eef3fb] px-3 py-1.5 text-[11px] font-bold text-[#213d77]">
        <span>
          Simulated Route Schedule — {trainName} ({trainNumber})
        </span>
        <span className="font-semibold text-[#5a6577]">
          {stops.length} Total Stops (Fictional Demo Data)
        </span>
      </div>

      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b border-[#d5dbe5] bg-[#f7f8fb] text-left text-[10px] font-bold uppercase tracking-wider text-[#5a6577]">
            <th className="px-3 py-1.5">#</th>
            <th className="px-3 py-1.5">Station</th>
            <th className="px-3 py-1.5">Arrival</th>
            <th className="px-3 py-1.5">Departure</th>
            <th className="px-3 py-1.5">Halt</th>
            <th className="px-3 py-1.5">Day</th>
            <th className="px-3 py-1.5 text-right">Distance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef0f4]">
          {stops.map((stop, idx) => (
            <tr key={`${trainNumber}-${stop.stationCode}-${idx}`} className="hover:bg-[#f9fbff]">
              <td className="px-3 py-1.5 font-mono text-[11px] text-[#5a6577]">
                {idx + 1}
              </td>
              <td className="px-3 py-1.5 font-semibold text-[#213d77]">
                {stop.stationName}{" "}
                <span className="font-mono text-[11px] font-bold text-[#5a6577]">
                  ({stop.stationCode})
                </span>
              </td>
              <td className="px-3 py-1.5 font-mono text-[11px] text-[#1f2937]">
                {stop.arrival}
              </td>
              <td className="px-3 py-1.5 font-mono text-[11px] text-[#1f2937]">
                {stop.departure}
              </td>
              <td className="px-3 py-1.5 text-[11px] text-[#5a6577]">
                {stop.haltMinutes > 0 ? `${stop.haltMinutes} min` : "--"}
              </td>
              <td className="px-3 py-1.5 text-[11px] text-[#1f2937]">
                Day {stop.day}
              </td>
              <td className="px-3 py-1.5 text-right font-mono text-[11px] text-[#1f2937]">
                {stop.distanceKm} km
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

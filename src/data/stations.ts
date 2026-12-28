import type { Station } from "@/types/search";

/**
 * Local sample dataset of commonly used Indian railway stations.
 * Delhi terminals (NDLS, DLI, NZM, ANVT) are listed separately.
 */
export const STATIONS: readonly Station[] = [
  { code: "NDLS", name: "New Delhi", city: "Delhi", state: "Delhi" },
  { code: "DLI", name: "Old Delhi Junction", city: "Delhi", state: "Delhi" },
  { code: "NZM", name: "Hazrat Nizamuddin", city: "Delhi", state: "Delhi" },
  { code: "ANVT", name: "Anand Vihar Terminal", city: "Delhi", state: "Delhi" },
  { code: "GZB", name: "Ghaziabad Junction", city: "Ghaziabad", state: "Uttar Pradesh" },
  { code: "CDG", name: "Chandigarh Junction", city: "Chandigarh", state: "Chandigarh" },
  { code: "KPD", name: "Katpadi Junction", city: "Vellore", state: "Tamil Nadu" },
  { code: "MMCT", name: "Mumbai Central", city: "Mumbai", state: "Maharashtra" },
  { code: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", city: "Mumbai", state: "Maharashtra" },
  { code: "BCT", name: "Mumbai Central (Legacy Code)", city: "Mumbai", state: "Maharashtra" },
  { code: "BDTS", name: "Bandra Terminus", city: "Mumbai", state: "Maharashtra" },
  { code: "LTT", name: "Lokmanya Tilak Terminus", city: "Mumbai", state: "Maharashtra" },
  { code: "MAS", name: "MGR Chennai Central", city: "Chennai", state: "Tamil Nadu" },
  { code: "MS", name: "Chennai Egmore", city: "Chennai", state: "Tamil Nadu" },
  { code: "SBC", name: "KSR Bengaluru City Junction", city: "Bengaluru", state: "Karnataka" },
  { code: "YPR", name: "Yesvantpur Junction", city: "Bengaluru", state: "Karnataka" },
  { code: "BPL", name: "Bhopal Junction", city: "Bhopal", state: "Madhya Pradesh" },
  { code: "RKMP", name: "Rani Kamalapati", city: "Bhopal", state: "Madhya Pradesh" },
  { code: "JP", name: "Jaipur Junction", city: "Jaipur", state: "Rajasthan" },
  { code: "LKO", name: "Lucknow Charbagh NR", city: "Lucknow", state: "Uttar Pradesh" },
  { code: "CNB", name: "Kanpur Central", city: "Kanpur", state: "Uttar Pradesh" },
  { code: "HWH", name: "Howrah Junction", city: "Kolkata", state: "West Bengal" },
  { code: "SDAH", name: "Sealdah", city: "Kolkata", state: "West Bengal" },
  { code: "BBS", name: "Bhubaneswar", city: "Bhubaneswar", state: "Odisha" },
  { code: "PUNE", name: "Pune Junction", city: "Pune", state: "Maharashtra" },
  { code: "ADI", name: "Ahmedabad Junction", city: "Ahmedabad", state: "Gujarat" },
  { code: "SC", name: "Secunderabad Junction", city: "Hyderabad", state: "Telangana" },
  { code: "HYB", name: "Hyderabad Deccan", city: "Hyderabad", state: "Telangana" },
  { code: "PNBE", name: "Patna Junction", city: "Patna", state: "Bihar" },
  { code: "NGP", name: "Nagpur Junction", city: "Nagpur", state: "Maharashtra" },
  { code: "AGC", name: "Agra Cantt", city: "Agra", state: "Uttar Pradesh" },
  { code: "BSB", name: "Varanasi Junction", city: "Varanasi", state: "Uttar Pradesh" },
  { code: "PRYJ", name: "Prayagraj Junction", city: "Prayagraj", state: "Uttar Pradesh" },
  { code: "ASR", name: "Amritsar Junction", city: "Amritsar", state: "Punjab" },
  { code: "BRC", name: "Vadodara Junction", city: "Vadodara", state: "Gujarat" },
  { code: "ST", name: "Surat", city: "Surat", state: "Gujarat" },
  { code: "GWL", name: "Gwalior Junction", city: "Gwalior", state: "Madhya Pradesh" },
  { code: "VGLJ", name: "Virangana Lakshmibai Jhansi", city: "Jhansi", state: "Uttar Pradesh" },
  { code: "KOAA", name: "Kolkata Chitpur", city: "Kolkata", state: "West Bengal" },
  { code: "TVC", name: "Thiruvananthapuram Central", city: "Thiruvananthapuram", state: "Kerala" },
  { code: "ERS", name: "Ernakulam Junction", city: "Kochi", state: "Kerala" },
  { code: "CBE", name: "Coimbatore Junction", city: "Coimbatore", state: "Tamil Nadu" },
  { code: "MDU", name: "Madurai Junction", city: "Madurai", state: "Tamil Nadu" },
  { code: "VSKP", name: "Visakhapatnam Junction", city: "Visakhapatnam", state: "Andhra Pradesh" },
  { code: "BZA", name: "Vijayawada Junction", city: "Vijayawada", state: "Andhra Pradesh" },
  { code: "JU", name: "Jodhpur Junction", city: "Jodhpur", state: "Rajasthan" },
  { code: "UDZ", name: "Udaipur City", city: "Udaipur", state: "Rajasthan" },
  { code: "DDN", name: "Dehradun", city: "Dehradun", state: "Uttarakhand" },
  { code: "HW", name: "Haridwar Junction", city: "Haridwar", state: "Uttarakhand" },
  { code: "GHY", name: "Guwahati", city: "Guwahati", state: "Assam" },
];

/**
 * Priority station codes for the three supported demonstration routes:
 * NDLS -> GZB, CDG -> KPD, KPD -> CDG.
 */
export const DEMO_ORIGIN_PRIORITY_CODES: readonly string[] = [
  "NDLS",
  "CDG",
  "KPD",
];

export const DEMO_DESTINATION_PRIORITY_CODES: readonly string[] = [
  "GZB",
  "KPD",
  "CDG",
];

export function findStationByCode(code: string | null | undefined): Station | undefined {
  if (!code) return undefined;
  const normalized = code.trim().toUpperCase();
  return STATIONS.find((s) => s.code === normalized);
}

export function formatStationLabel(station: Station): string {
  return `${station.name} - ${station.code}`;
}

export function getPrioritizedStations(
  priorityCodes: readonly string[] = [],
  limit = 8
): Station[] {
  const seen = new Set<string>();
  const prioritized: Station[] = [];

  for (const code of priorityCodes) {
    const station = findStationByCode(code);
    if (station && !seen.has(station.code)) {
      seen.add(station.code);
      prioritized.push(station);
    }
  }

  const remaining = STATIONS.filter((station) => !seen.has(station.code));
  return [...prioritized, ...remaining].slice(0, limit);
}

export function searchStations(
  query: string,
  limit = 8,
  priorityCodes: readonly string[] = []
): Station[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return getPrioritizedStations(priorityCodes, limit);
  }

  const priorityRank = new Map<string, number>();
  priorityCodes.forEach((code, index) => {
    priorityRank.set(code.toUpperCase(), priorityCodes.length - index);
  });

  const scored = STATIONS.map((station) => {
    const code = station.code.toLowerCase();
    const name = station.name.toLowerCase();
    const city = station.city.toLowerCase();
    const formatted = `${name} - ${code}`;

    let score = 0;
    if (code === trimmed) score = 100;
    else if (code.startsWith(trimmed)) score = 85;
    else if (city.startsWith(trimmed)) score = 70;
    else if (name.startsWith(trimmed)) score = 65;
    else if (code.includes(trimmed)) score = 50;
    else if (city.includes(trimmed)) score = 40;
    else if (name.includes(trimmed) || formatted.includes(trimmed)) score = 30;

    // Slight tie-breaker boost for stations on supported demo routes
    if (score > 0) {
      const rank = priorityRank.get(station.code) ?? 0;
      score += rank * 2;
    }

    return { station, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.station.name.localeCompare(b.station.name));

  return scored.slice(0, limit).map((entry) => entry.station);
}

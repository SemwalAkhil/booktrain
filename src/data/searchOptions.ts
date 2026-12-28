import type { QuotaOption, TravelClassOption } from "@/types/search";

export const TRAVEL_CLASS_OPTIONS: readonly TravelClassOption[] = [
  { code: "ALL", label: "All Classes" },
  { code: "EA", label: "Anubhuti Class (EA)" },
  { code: "1A", label: "AC First Class (1A)" },
  { code: "EV", label: "Vistadome AC (EV)" },
  { code: "EC", label: "Exec. Chair Car (EC)" },
  { code: "2A", label: "AC 2 Tier (2A)" },
  { code: "FC", label: "First Class (FC)" },
  { code: "3A", label: "AC 3 Tier (3A)" },
  { code: "3E", label: "AC 3 Economy (3E)" },
  { code: "SL", label: "Sleeper (SL)" },
  { code: "2S", label: "Second Sitting (2S)" },
  { code: "CC", label: "AC Chair Car (CC)" },
];

export const QUOTA_OPTIONS: readonly QuotaOption[] = [
  { code: "GENERAL", label: "GENERAL" },
  { code: "LADIES", label: "LADIES" },
  { code: "LOWER BERTH/SR.CITIZEN", label: "LOWER BERTH/SR.CITIZEN" },
  { code: "PERSON WITH DISABILITY", label: "PERSON WITH DISABILITY" },
  { code: "DUTY PASS", label: "DUTY PASS" },
  { code: "TATKAL", label: "TATKAL" },
  { code: "PREMIUM TATKAL", label: "PREMIUM TATKAL" },
];

export const DEMO_ADVANCE_RESERVATION_DAYS = 120;

export interface Station {
  code: string;
  name: string;
  city: string;
  state: string;
}

export type TravelClassCode =
  | "ALL"
  | "EA"
  | "1A"
  | "EV"
  | "EC"
  | "2A"
  | "FC"
  | "3A"
  | "3E"
  | "SL"
  | "2S"
  | "CC";

export interface TravelClassOption {
  code: TravelClassCode;
  label: string;
}

export type QuotaCode =
  | "GENERAL"
  | "LADIES"
  | "LOWER BERTH/SR.CITIZEN"
  | "PERSON WITH DISABILITY"
  | "DUTY PASS"
  | "TATKAL"
  | "PREMIUM TATKAL";

export interface QuotaOption {
  code: QuotaCode;
  label: string;
}

export interface SearchPreferences {
  pwdConcession: boolean;
  flexibleDate: boolean;
  availableBerth: boolean;
  railwayPassConcession: boolean;
}

export interface TrainSearchQuery {
  from: string;
  to: string;
  date: string; // ISO YYYY-MM-DD
  travelClass: TravelClassCode;
  quota: QuotaCode;
  preferences: SearchPreferences;
}

export interface SearchValidationErrors {
  from?: string;
  to?: string;
  date?: string;
  general?: string;
}

import type {
  BerthPreference,
  ContactDetails,
  Gender,
  GstDetails,
  Passenger,
} from "@/types/booking";

export interface PassengerRowErrors {
  name?: string;
  age?: string;
  gender?: string;
  nationality?: string;
}

export interface PassengerFormErrors {
  passengers: Record<string, PassengerRowErrors>;
  email?: string;
  mobile?: string;
  gstin?: string;
  businessName?: string;
  general?: string;
}

export const GENDER_OPTIONS: readonly { value: Gender; label: string }[] = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "TRANSGENDER", label: "Transgender" },
];

export const BERTH_PREFERENCE_OPTIONS: readonly {
  value: BerthPreference;
  label: string;
}[] = [
  { value: "NO_PREFERENCE", label: "No Preference" },
  { value: "LOWER", label: "Lower" },
  { value: "MIDDLE", label: "Middle" },
  { value: "UPPER", label: "Upper" },
  { value: "SIDE_LOWER", label: "Side Lower" },
  { value: "SIDE_UPPER", label: "Side Upper" },
  { value: "WINDOW_SIDE", label: "Window Side" },
];

export const NATIONALITY_OPTIONS: readonly string[] = [
  "India",
  "Other (Demo)",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[6-9]\d{9}$/;
const DEMO_GSTIN_RE = /^[0-9A-Z]{15}$/;

export function validatePassengerDraft(
  passengers: readonly Passenger[],
  contact: ContactDetails,
  gst: GstDetails
): { isValid: boolean; errors: PassengerFormErrors } {
  const errors: PassengerFormErrors = {
    passengers: {},
  };

  if (passengers.length === 0) {
    errors.general = "Please add at least one passenger to continue.";
  }

  for (const pax of passengers) {
    const rowErr: PassengerRowErrors = {};
    const trimmedName = pax.name.trim();
    if (!trimmedName) {
      rowErr.name = "Passenger name is required.";
    } else if (trimmedName.length < 2) {
      rowErr.name = "Name must be at least 2 characters.";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(trimmedName)) {
      rowErr.name = "Name can only contain letters and basic punctuation.";
    }

    const ageNum = Number(pax.age);
    if (!pax.age.trim()) {
      rowErr.age = "Age is required.";
    } else if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
      rowErr.age = "Enter a valid age (1–120).";
    }

    if (!pax.gender) {
      rowErr.gender = "Select gender.";
    }

    if (!pax.nationality.trim()) {
      rowErr.nationality = "Select nationality.";
    }

    if (Object.keys(rowErr).length > 0) {
      errors.passengers[pax.id] = rowErr;
    }
  }

  if (!contact.email.trim()) {
    errors.email = "Demo contact email is required.";
  } else if (!EMAIL_RE.test(contact.email.trim())) {
    errors.email = "Enter a valid email address format (e.g. demo@example.com).";
  }

  if (!contact.mobile.trim()) {
    errors.mobile = "Demo mobile number is required.";
  } else if (!MOBILE_RE.test(contact.mobile.trim())) {
    errors.mobile = "Enter a valid 10-digit Indian-format demo mobile number.";
  }

  if (gst.enabled) {
    if (!gst.gstin.trim()) {
      errors.gstin = "Enter a 15-character fictional GSTIN or uncheck GST.";
    } else if (!DEMO_GSTIN_RE.test(gst.gstin.trim().toUpperCase())) {
      errors.gstin = "GSTIN must be 15 uppercase alphanumeric characters.";
    }
    if (!gst.businessName.trim()) {
      errors.businessName = "Enter a fictional business name or uncheck GST.";
    }
  }

  const hasPassengerErrors = Object.keys(errors.passengers).length > 0;
  const isValid =
    !errors.general &&
    !hasPassengerErrors &&
    !errors.email &&
    !errors.mobile &&
    !errors.gstin &&
    !errors.businessName;

  return { isValid, errors };
}

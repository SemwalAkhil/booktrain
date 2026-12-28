import type {
  DemoBookingRecord,
  PaymentMethodCategory,
} from "@/types/payment";

export interface PaymentMethodMeta {
  code: PaymentMethodCategory;
  label: string;
  description: string;
  options: readonly string[];
}

export const PAYMENT_METHODS: readonly PaymentMethodMeta[] = [
  {
    code: "UPI",
    label: "UPI (Simulated)",
    description: "Fictional handle & simulated QR code preview only.",
    options: ["demo.railbook@upi"],
  },
  {
    code: "CARDS",
    label: "Cards (Simulated)",
    description:
      "Select a fictional card network. No real card number, CVV, or expiry is collected.",
    options: ["RuPay Demo", "Visa Demo", "Mastercard Demo"],
  },
  {
    code: "NET_BANKING",
    label: "Net Banking (Simulated)",
    description: "Choose a fictional bank for simulated processing.",
    options: [
      "Demo State Bank",
      "Sample National Bank",
      "Mock Metro Bank",
      "Test Citizen Bank",
    ],
  },
  {
    code: "WALLETS",
    label: "Wallets (Simulated)",
    description: "Choose a fictional demo wallet option.",
    options: ["RailPay Demo Wallet", "SamplePay Wallet", "DemoCash Wallet"],
  },
];

export const CONFIRMED_BOOKINGS_STORAGE_KEY = "railbook_confirmed_bookings_v1";

export function getPaymentMethodLabel(code: PaymentMethodCategory): string {
  return PAYMENT_METHODS.find((m) => m.code === code)?.label ?? code;
}

export function saveConfirmedBookingToSession(record: DemoBookingRecord): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(CONFIRMED_BOOKINGS_STORAGE_KEY);
    const existing: DemoBookingRecord[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((b) => b.bookingRef !== record.bookingRef);
    const next = [record, ...filtered];
    window.sessionStorage.setItem(
      CONFIRMED_BOOKINGS_STORAGE_KEY,
      JSON.stringify(next)
    );
  } catch {
    // ignore storage errors in restricted environments
  }
}

export function createClientIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

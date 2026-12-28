export const DEMO_WARNING_TEXT =
  "INDEPENDENT DEMONSTRATION WEBSITE — NOT AFFILIATED WITH IRCTC OR INDIAN RAILWAYS. DEMO BOOKINGS ONLY — NOT VALID FOR TRAVEL.";

export const BRAND_NAME = "RailBook Demo";
export const BRAND_TAGLINE = "Independent Railway Reservation Simulator";

export interface NavItem {
  label: string;
  href: string;
  highlight?: boolean;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: "HOME", href: "/" },
  { label: "TRAINS", href: "/trains" },
  { label: "MY BOOKINGS", href: "/my-bookings" },
  { label: "PASSENGERS", href: "/booking/passengers" },
  { label: "REVIEW", href: "/booking/review" },
  { label: "PAYMENT", href: "/booking/payment" },
  { label: "CONFIRMATION", href: "/booking/confirmation" },
];

export const BOOKING_STEPS = [
  { key: "search", label: "Search Trains", href: "/trains" },
  { key: "passengers", label: "Passenger Details", href: "/booking/passengers" },
  { key: "review", label: "Review Journey", href: "/booking/review" },
  { key: "payment", label: "Simulated Payment", href: "/booking/payment" },
  { key: "confirmation", label: "Demo Ticket", href: "/booking/confirmation" },
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: "Reservation Demo",
    links: [
      { label: "Book Ticket (Home)", href: "/" },
      { label: "Train Search Results", href: "/trains" },
      { label: "Demo Login", href: "/login" },
      { label: "My Demo Bookings", href: "/my-bookings" },
    ],
  },
  {
    heading: "Booking Workflow",
    links: [
      { label: "Passenger Details", href: "/booking/passengers" },
      { label: "Review Journey", href: "/booking/review" },
      { label: "Simulated Payment", href: "/booking/payment" },
      { label: "Confirmation & Ticket", href: "/booking/confirmation" },
    ],
  },
  {
    heading: "Transparency Notice",
    links: [
      { label: "Independent Demo Project", href: "/" },
      { label: "No Real Ticket Reservations", href: "/" },
      { label: "No Real Payments Collected", href: "/" },
      { label: "Sample Data Only", href: "/" },
    ],
  },
  {
    heading: "Project Scope",
    links: [
      { label: "Desktop-First Interface", href: "/" },
      { label: "1920x1080 Primary Reference", href: "/" },
      { label: "1366x768 & 1536x864 Ready", href: "/" },
      { label: "Phase 1 — Foundation", href: "/" },
    ],
  },
] as const;

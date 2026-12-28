import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function MyBookingsPage() {
  return (
    <RoutePlaceholder
      title="My Demo Bookings"
      routePath="/my-bookings"
      phaseLabel="Planned: Phase 6"
      description="This route will list previously generated demo bookings persisted in SQLite via Prisma, allowing users to inspect confirmations and run simulated cancellations."
      plannedItems={[
        "Persistent list of fictional demo bookings",
        "Status filter (Confirmed / Cancelled)",
        "Quick view of confirmation and demo ticket",
        "Simulated booking cancellation flow",
        "Empty state when no demo bookings exist",
        "Clear sample-data disclaimer on every row",
      ]}
    />
  );
}

import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function TrainsPage() {
  return (
    <RoutePlaceholder
      title="Train Search Results & Availability"
      routePath="/trains"
      phaseLabel="Planned: Phase 2"
      activeStepKey="search"
      description="This route will display matching demo trains, departure/arrival times, duration, running days, travel class tabs, date-wise demo availability, and simulated fares."
      plannedItems={[
        "Train name, number, and running-day indicators",
        "Departure, arrival, and journey duration display",
        "Journey class selector with date-wise demo availability",
        "Demo fare calculation per class and quota",
        "Filters (class, quota, departure window) and sorting",
        "Inline train stoppages/schedule preview",
      ]}
    />
  );
}

import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function ReviewPage() {
  return (
    <RoutePlaceholder
      title="Review Journey"
      routePath="/booking/review"
      phaseLabel="Planned: Phase 4"
      activeStepKey="review"
      description="This route will display the complete selected journey summary, passenger list, fare breakdown, and navigation options to edit details or continue to simulated payment."
      plannedItems={[
        "Selected train, stations, date, class, and quota",
        "Complete passenger summary table",
        "Itemized demo fare breakdown and convenience fee",
        "Edit and Back controls preserving state",
        "Demo confirmation checkbox before payment",
        "Clear non-official booking reminder",
      ]}
    />
  );
}

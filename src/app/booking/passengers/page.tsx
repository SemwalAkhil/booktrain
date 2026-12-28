import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function PassengersPage() {
  return (
    <RoutePlaceholder
      title="Passenger Details"
      routePath="/booking/passengers"
      phaseLabel="Planned: Phase 4"
      activeStepKey="passengers"
      description="This route will collect fictional passenger details, berth preferences, contact info, optional GST demo fields, and reservation preferences for the selected demo train."
      plannedItems={[
        "Add and remove multiple passengers",
        "Name, age, gender, nationality, and berth preference",
        "Fictional contact email and phone fields",
        "Optional demo GST details section",
        "Reservation preferences & demo travel insurance",
        "Client and server-side form validation",
      ]}
    />
  );
}

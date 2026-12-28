import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function ConfirmationPage() {
  return (
    <RoutePlaceholder
      title="Booking Confirmation & Demo Ticket"
      routePath="/booking/confirmation"
      phaseLabel="Planned: Phase 5"
      activeStepKey="confirmation"
      description="This route will render the confirmed demo booking with a unique booking reference, fictional PNR, fare summary, printable/downloadable demo ticket, and prominent NOT VALID FOR TRAVEL watermark."
      plannedItems={[
        "Unique demo booking reference and fictional PNR",
        "Journey and passenger confirmation summary",
        "Fare breakdown and simulated payment status",
        "Downloadable demo PDF ticket generation",
        "Clear DEMO TICKET — NOT VALID FOR TRAVEL banner",
        "Direct link to My Demo Bookings history",
      ]}
    />
  );
}

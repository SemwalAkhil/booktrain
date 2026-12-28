import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function PaymentPage() {
  return (
    <RoutePlaceholder
      title="Simulated Payment Gateway"
      routePath="/booking/payment"
      phaseLabel="Planned: Phase 5"
      activeStepKey="payment"
      description="This route will provide a purely simulated payment interface to test success, failure, and cancellation outcomes without collecting real cards, UPI IDs, or bank credentials."
      plannedItems={[
        "Sample payment tabs: UPI, Cards, Net Banking, Wallets",
        "Zero real payment credential collection",
        "Explicit Simulate Success / Failure / Cancel actions",
        "Booking fare summary sidebar",
        "Graceful error and retry states",
        "Persistent demo booking creation via API route",
      ]}
    />
  );
}

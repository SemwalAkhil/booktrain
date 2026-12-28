import { RoutePlaceholder } from "@/components/layout/RoutePlaceholder";

export default function LoginPage() {
  return (
    <RoutePlaceholder
      title="Sample Demo Login"
      routePath="/login"
      phaseLabel="Planned: Phase 3"
      description="This route will provide a clearly labeled simulated login screen with a 'Continue as Demo User' option. No real IRCTC credentials, passwords, or OTPs will ever be collected."
      plannedItems={[
        "Prominent sample-only authentication warning",
        "One-click Continue as Demo User flow",
        "Optional fictional demo profile preview",
        "No real password storage or external auth",
        "Redirect back to booking workflow after login",
        "Demo session indicator in header",
      ]}
    />
  );
}

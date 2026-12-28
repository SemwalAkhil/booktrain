import type { ReactNode } from "react";
import { DemoAuthProvider } from "@/features/authentication/DemoAuthProvider";
import { DemoWarningBanner } from "./DemoWarningBanner";
import { PortalHeader } from "./PortalHeader";
import { PortalFooter } from "./PortalFooter";

interface DesktopShellProps {
  children: ReactNode;
}

export function DesktopShell({ children }: DesktopShellProps) {
  return (
    <DemoAuthProvider>
      <div className="flex min-h-screen flex-col bg-[#f2f4f8]">
        <DemoWarningBanner />
        <PortalHeader />
        <main className="flex-1">{children}</main>
        <PortalFooter />
      </div>
    </DemoAuthProvider>
  );
}

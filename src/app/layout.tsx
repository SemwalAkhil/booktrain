import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import { DesktopShell } from "@/components/layout/DesktopShell";
import "./globals.css";

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RailBook Demo — Independent Railway Reservation Simulator",
  description:
    "Independent desktop railway reservation portal simulator. Not affiliated with IRCTC or Indian Railways. Demo bookings only — not valid for travel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${quicksand.variable} h-full antialiased`}>
      <body className="min-h-full">
        <DesktopShell>{children}</DesktopShell>
      </body>
    </html>
  );
}

import Link from "next/link";
import { BRAND_NAME, DEMO_WARNING_TEXT, FOOTER_COLUMNS } from "@/lib/constants";

export function PortalFooter() {
  return (
    <footer className="mt-auto w-full border-t-[3px] border-[#fb792b] bg-[#2c215d] text-white">
      {/* Upper footer links band */}
      <div className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="grid grid-cols-4 gap-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="m-0 mb-3 border-b border-white/20 pb-1.5 text-[13px] font-bold uppercase tracking-wider text-white">
                {col.heading}
              </h3>
              <ul className="m-0 list-none space-y-2 p-0">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[12px] font-medium text-white/85 no-underline transition-colors hover:text-[#fb792b] hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Lower disclaimer & copyright bar */}
      <div className="border-t border-white/15 bg-[#201747]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-3 text-[11px] text-white/80">
          <p className="m-0 font-semibold">{DEMO_WARNING_TEXT}</p>
          <p className="m-0 shrink-0 font-medium">
            © {BRAND_NAME} — Independent UI Simulator
          </p>
        </div>
      </div>
    </footer>
  );
}

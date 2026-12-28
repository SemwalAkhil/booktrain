<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## Independent Railway Reservation Demo — Project Rules

This repository is an **independent railway reservation demonstration portal** inspired by the traditional Indian Railways desktop booking experience. It is **NOT** affiliated with IRCTC or Indian Railways.

### Mandatory transparency rules
- Display the persistent warning banner above the header on **every page**:
  `INDEPENDENT DEMONSTRATION WEBSITE — NOT AFFILIATED WITH IRCTC OR INDIAN RAILWAYS. DEMO BOOKINGS ONLY — NOT VALID FOR TRAVEL.`
- The warning banner must stay visible during navigation, booking, review, payment, and confirmation.
- Never collect real IRCTC usernames, passwords, OTPs, payment credentials, or banking information.
- Never submit real railway reservations, cancellations, or payments.
- Use independent project branding (`RailBook Demo`). Do not reproduce official IRCTC/Indian Railways logos or claim official affiliation.
- Mark all generated tickets and data clearly as sample/demo data (`DEMO TICKET — NOT VALID FOR TRAVEL`).

### Target platform (desktop-only)
- Desktop browsers only in the initial release.
- Primary reference viewport: `1920x1080`.
- Also support: `1366x768` and `1536x864`.
- Do not implement mobile layouts, mobile drawers, or mobile-specific responsive breakpoints.

### Visual design system
- Primary navy: `#213D77`
- Action orange: `#FB792B`
- Footer purple: `#2C215D`
- Background: white (`#FFFFFF`) and light grey (`#F2F4F8` / `#F7F8FA`)
- Typography: `Quicksand` (`next/font/google`), base `14px`
- Borders: thin light grey (`#D5DBE5`)
- Controls: compact rectangular Bootstrap-style inputs and buttons (`2px–4px` border radius).
- Preserve the traditional high-density railway portal aesthetic; do not redesign as a modern SaaS dashboard.

### Architecture & scope rules
- Use Next.js App Router, TypeScript (`strict`), Tailwind CSS v4, React 19, Next.js API routes where needed, SQLite + Prisma for persistent demo data, and Playwright for browser tests.
- Keep business logic separate from UI components (`src/services`, `src/lib`, `src/data`, `src/types`).
- Structure features under `src/features/{search,booking,authentication,payment}` and shared UI under `src/components/`.
- Planned routes: `/`, `/trains`, `/login`, `/booking/passengers`, `/booking/review`, `/booking/payment`, `/booking/confirmation`, `/my-bookings`.
- Do NOT implement PNR enquiry, train tracking, train schedules service pages, or other secondary railway services in the initial release.
- Avoid unnecessary dependencies. Always inspect `package.json` before adding packages.
- Do not invent live train availability; keep sample/demo data isolated from future live integrations.
- Keep the application runnable and verified after every development phase.
- Work incrementally: only implement the currently requested phase.

# Progress log

## 2026-12-05
- Audit: existing business backend (missions, applications, collaborations, deliverables, portfolio, simulated funding), which is transactional, uses row locks and handles idempotency. There were no pages except the default Next.js page.
- `npx next typegen` fixes the `LayoutProps` error. `npm run typecheck` and `npm run lint` report 0 errors.
- Added `lucide-react`.
- Blocker: `DATABASE_URL` empty in `.env.local`.

## 2026-12-05 (continued) — interrupted by the usage limit
Done (compiled, `npm run typecheck` at 0 errors, **nothing tested against the database** because `DATABASE_URL` was empty):
- Extended schema: services, requests, subscriptions, notifications, recommendations, collaboration with an exclusive source. Migration `drizzle/0001_*.sql` generated, not applied.
- Business layer: `src/server/services.ts`, `account.ts`, `shared.ts`, notifications and proposed recommendation in `commands.ts`, plans centralised in `src/lib/plans.ts`.
- Server actions: `src/app/actions/{missions,services,account}.ts`.
- Dark black/red design system (`globals.css`), UI components, header and mobile menu, footer.
- Pages: home, sign-in, sign-up, missions list and detail, services list and detail, talents list and detail, non-profits, organization pages, pricing, legal, 404, error, dashboard overview, dashboard missions (list, new, manage), dashboard collaborations (list, detail).

Remaining: dashboard pages for applications, services (list and creation), requests, career, funding, subscription, notifications, profile (the sidebar already links to them, they returned 404). Then seed, `next build`, unit and E2E tests, deployment.

## 2026-12-05 (resumed)
- Added the 8 missing dashboard pages: applications, services (list and creation), requests, career view, funding, subscription, notifications, profile.
- `scripts/seed.ts`: deterministic, fictional and non-destructive dataset. `docs/DEMO.md` lists the accounts.
- Real checks: `npm run typecheck` OK, `npm run lint` OK (1 inherited warning), `npm test` 11/11, `next build` OK (30 routes, compiled with a dummy DB URL, no connection).
- Still blocked: `DATABASE_URL` empty. No journey had been run against Neon and no page had been inspected in a browser.

## 2026-12-05 (database connected)
- Neon connection verified. Migrations 0000 and 0001 applied. Seed applied, then re-run with no changes.
- SQL consistency checks: 0 funded missions whose total differs from the budget, 0 fundraisers above their goal.
- HTTP smoke test: public routes return 200, the dashboard returns 307 when signed out, 404 on an unknown URL, wrong password returns 401. Pages reserved for another role redirect (307).
- Playwright: 7/7 E2E locally (A skill donation, B service, C funding and rejected overshoot, C bis idempotency, D quota, downgrade and premium, E isolation between accounts, F persistence).
- Fixes from the tests: `role="status"` announcements when an action replaces a form with a state, mobile overflow in the dashboard (`min-w-0`). No overflow left from 320 to 1440 px.
- Open issue: E2E tests write to the demo database (missions prefixed "[E2E]" are visible). A Neon test branch or a cleanup is needed.
- Not done yet: Vercel deployment, axe and screen-reader audit, application-level rate limiting (beyond Better Auth), README.

## 2026-12-05 (feedback after the online test)
- Vercel deployment fixed (`vercel.json` framework nextjs); online test validated by the maintainer.
- Light mode by default, renamed to **Skillora** (demo emails unchanged in the database).
- Home: hero, live register, three actors (photos), three mission states, locked sections, pricing, CTA. No missions or talents listed anymore.
- Public sections replaced with presentation pages when signed out; talent directory reserved for Connect/Impact plans.
- Animations: reveal on scroll, slow photo zoom; `prefers-reduced-motion` respected, content visible without JS.
- Checks: typecheck 0, lint 0 errors, unit 11/11, E2E 8/8 (new G — access), `next build` OK.

## 2026-12-07 (open source release)
- Whole product translated into English: UI, server messages, validation errors, seed data, tests and documentation.
- English URLs: `/sign-in`, `/sign-up`, `/dashboard/*`, `/services`, `/organizations/[id]`, `/pricing` (old French URLs now return 404).
- Hard-coded demo password removed: the seed reads `SEED_DEMO_PASSWORD`, the E2E tests read `E2E_DEMO_PASSWORD`.
- New README, CONTRIBUTING and MIT license.
- Checks: `npm run typecheck` OK, `npm run lint` 0 errors (1 inherited warning), `npm test` 11/11, `npm run build` OK. E2E tests updated but **not re-run** after the translation (they need a database and a running server).

# Skillora — task board

Original goal: a functional, demonstrable MVP (32-hour hackathon, solo builder). The project now continues as open source.
Statuses: TODO / DOING / BLOCKED / IMPLEMENTED / VERIFIED. VERIFIED requires real evidence (command, browser, database).
Product reference: `docs/PRODUCT.md`. Art direction: light mode by default (off-white paper, black ink, red accent), decided after the online test of 2026-12-05.

## Blockers
| ID | Blocker | Required action |
|---|---|---|
| B1 | ~~Empty `DATABASE_URL`~~: resolved on 2026-12-05 | — |
| B2 | ~~Unknown deployment URL~~: deployed on Vercel on 2026-12-05 | Add the public URL to the README |

## P0 — demonstrable journeys
| ID | Task | Status | Acceptance criterion | Evidence |
|---|---|---|---|---|
| T01 | Repo audit, typecheck, lint | VERIFIED | `tsc` and `eslint` with 0 errors | `npm run typecheck`, `npm run lint` |
| T02 | Better Auth route `/api/auth/[...all]` | VERIFIED | sign-up and sign-in through the UI | |
| T03 | Light design system, red accent (tokens, buttons, fields, statuses, cards) | VERIFIED (screenshots 1440/390, 0 overflow) | computed AA contrast, 4 px radius | |
| T04 | Schema: services, requests, subscriptions, notifications, recommendations | VERIFIED (migrations 0000 and 0001 applied on Neon) | migration generated and applied | |
| T05 | Neon connection + migrations | VERIFIED | `select 1` then `db:migrate` OK | |
| T06 | Sign-up / sign-in per role, redirect to `/dashboard` | VERIFIED (E2E) | AC01, AC02 | |
| T07 | Landing page fed by the database | VERIFIED | no hard-coded numbers | |
| T08 | Mission catalogue: filters, pagination, detail | VERIFIED (E2E F) | AC04, AC15 | |
| T09 | Mission publishing (non-profit) | VERIFIED (E2E A) | draft + publish | |
| T10 | Application, acceptance, collaboration | VERIFIED (E2E A) | AC06, AC10 | |
| T11 | Deliverable, revision, approval, portfolio | VERIFIED (E2E A) | AC07, AC08 | |
| T12 | Recommendation proposed then approved | IMPLEMENTED (draft and placeholder guard covered by E2E A; approval not tested end to end) | AC09 | |
| T13 | Simulated, idempotent funding, switch to `secured` | VERIFIED (E2E C, C bis) | AC11, AC12, AC13 | |
| T14 | Donated services, request, acceptance | VERIFIED (E2E B) | AC05 | |
| T15 | Simulated subscriptions and server-side quotas | VERIFIED (E2E D) | AC03, AC14 | |
| T16 | Persistent notifications | IMPLEMENTED (no dedicated test) | mark one / mark all as read | |
| T17 | Reproducible fictional seed, demo accounts | VERIFIED (2nd run: no change) | `npm run db:seed` twice without duplicates | |
| T18 | Dashboards per role | IMPLEMENTED (no dedicated test) | indicators computed in the database | |
| T19 | Unit tests of the rules and E2E journeys A to G | VERIFIED locally (11 unit, 8 Playwright E2E) | | |
| T20 | Build + Vercel deployment + smoke test | VERIFIED (online test by the maintainer) | real journey on the deployed URL | |
| T21 | UI pages for every P0 feature | VERIFIED (30 routes, `next build` OK) | | |

## Open source release (2026-12-07)
| ID | Task | Status |
|---|---|---|
| OS1 | Translate the UI, code comments, seed, tests and docs into English | DONE — typecheck, lint, unit tests and build pass; E2E not re-run after translation |
| OS2 | English URLs (`/sign-in`, `/dashboard`, `/services`, `/pricing`…) | DONE |
| OS3 | Remove the hard-coded demo password (`SEED_DEMO_PASSWORD`, `E2E_DEMO_PASSWORD`) | DONE |
| OS4 | README, CONTRIBUTING, MIT license | DONE |
| OS5 | Isolate E2E tests from the demo database (Neon test branch or cleanup) | TODO |
| OS6 | CI (lint, typecheck, unit tests, build) on pull requests | TODO |

## P1
Multi-need projects, messaging, advanced search, company opportunities, exports, advanced Premium career view, email alerts.

## P2
Real payments, sponsored programmes, full i18n, document verification, multi-member organizations.

## Decisions and assumptions
- D1: product name **Skillora** (like the repo), centralised in `src/lib/brand.ts`. Demo emails keep the `demo.skilldonation.test` domain already present in the database.
- D2: Prettier is not added. ESLint is enough and a global reformat would blur diffs.
- D3: no shadcn/ui. Hand-made CSS components stay light and accessible. Icons come from Lucide.
- D4: a single `name` field (display name). Separate first/last names are deferred to P1.
- D5: no transactional email, so email verification and password reset are disabled. The UI says so.
- D6: organization verification is simulated (`DEMO_AUTO_VERIFY=true`) and labelled as such.
- D7: funding and subscriptions are simulated, flagged `is_simulated`, and the notice "Simulated funding — demo mode" is displayed.
- D8: when signed out, Missions / Services / Non-profits / Talents are presentation pages (3 non-profits previewed) inviting visitors to sign up. The talent directory is reserved for Connect/Impact companies; talent pages remain readable by non-profits (to review applications). Unsplash photos, credits in `public/images/CREDITS.md`.
- D9 (open source): the whole product is in English; the database column `users.locale` still defaults to `"fr"` (changing it needs a migration). Recommendation drafts created before the translation contain the French placeholder `[À compléter`, which is still blocked on approval.

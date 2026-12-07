# Skillora — Product Requirements Document
Version 1.0 • Reference specification • Hackathon MVP and target vision

> This document describes the **target product**. It does not claim that every feature is implemented: see `docs/TASKS.md` and the README for what the MVP actually ships.

## 1. Vision and principles
**Talent creates impact. Impact reveals talent.** Skillora is an international marketplace for donated professional services: non-profits get access to skills, professionals offer short services and build verifiable experience, and companies and individuals fund paid missions. The product is neither a general volunteering portal nor a staff-secondment platform. The intended differentiation combines a Fiverr-style service catalogue, non-profit needs, targeted funding and a verified impact portfolio. This differentiation and willingness to pay still need commercial validation.

### Goals
- Non-profit: reduce the financial barriers to delivering projects and obtain usable deliverables.
- Professional, especially junior: contribute freely, gain real experience, grow a portfolio and access paid missions.
- Company: fund concrete results, document its commitment, discover consenting talent and recruit.
- Individual: support a specific need without having to build a full professional profile.
- Platform: recurring B2B and professional revenue, transparent coordination fees and, later, sponsored programmes.

### Scope and priorities
P0 = essential for the demo; P1 = after P0 if time allows; P2 = production/evolution. No inactive button is presented as functional. Unbuilt features are hidden or explicitly labelled. P0: authentication, three roles, profiles, catalogue, publishing needs and services, applications/requests, selection, collaboration, delivery, approval, portfolio, simulated but persistent funding and subscriptions, server-side permissions, deployment. P1: multi-need projects, richer notifications, messaging, advanced search, company opportunities, exports. P2: real payments, sponsored programmes, full internationalisation, advanced document verification, multi-member management. Out of scope: employee secondment, bench time, equipment, general volunteering, mandatory AI.

## 2. Identity, accounts and permissions
### AUTH-01 — Shared account (P0)
Fields: UUID, first name, last name, unique normalised email, password managed by an authentication library (never stored in plain text), main role PROFESSIONAL/ASSOCIATION/COMPANY, language, time zone, country, optional avatar, creation date, update date, email-verified flag, active/suspended/deleted state, accepted terms version and date, notification preferences. Optional private phone number; no mandatory date of birth or home address. An individual can donate money without filling in their skills. The role is chosen at sign-up and cannot be changed through an arbitrary client field. Organizations are entities separate from their representatives. MVP: one administrator per organization; target: members and invitations. A separate platform administrator, never selectable at sign-up.

Sign-up: field validation, consent to the terms separate from marketing communications, verification email, role-specific onboarding, redirect to the dashboard. Sign-in, sign-out, password recovery with a single-use expiring token, session invalidation after sensitive changes, profile editing, email change with re-verification, account export and deletion. Generic sign-in errors to limit account enumeration. Rate-limit attempts. If transactional email is unavailable in the demo, document the local mode and do not pretend emails are sent. Seed accounts are fictional.

### PROF-01 — Professional profile (P0)
Public first/last name according to preference, professional title, bio (1000 characters), main professional category, secondary categories depending on plan, structured skills, self-declared level junior/intermediate/senior, languages and levels, optional country/city, availability (hours/week, dates), remote/hybrid/on-site, preferred causes, optional portfolio/GitHub/LinkedIn links, optional experience and education, profile visibility and consent to recruiter contact. Email and phone stay private. An incomplete profile can browse and fund; publishing and applying require a verified email, a title, a category and relevant skills. Do not confuse professional category and social cause. Configurable proposal: Free 1 professional category, Premium 3; Free 10 skills, Premium 30; up to 5 preferred causes for everyone. A developer can select frontend/backend within their category without buying a subscription. Categories structure the offers without arbitrarily forbidding a relevant application outside the category. On downgrade, ask the user to choose the active category; keep history and existing missions.

### ORG-01 — Non-profit (P0)
Representative: shared fields, role and declared authority. Organization: official name, public name, description, logo, country, city, private administrative address if needed, website, contact email, optional phone, country-specific legal identifier (e.g. RNA/SIREN in France), causes, beneficiaries described without identifying data, area of operation, optional size, verification status pending/verified/rejected, private documents in production. Public profile: mission, causes, needs, projects, results, authorised partners. Publishing requires verification (by an administrator, or seeded verified non-profits). Rejections are justified and can be corrected. Never present a fictional verification as a real legal check.

### ORG-02 — Company (P0)
Representative: shared fields, job title. Organization: legal name, trading name, industry, optional size, country, city, legal identifier if applicable, website, logo, description, supported causes, business email, private billing contact, verification status. Public profile: commitments, confirmed funding, results, consenting partners. Funding allowed after appropriate checks; recruiting and contact depend on the plan and on the talent's consent. No staff secondment.

### RBAC-01 — Access matrix
Visitor: read public pages, browse projects to fund and, in the target product, contribute via a guest flow (P0: account required if needed). Professional: manage their profile/services/applications, deliver their own collaborations, fund. Non-profit: manage only its own needs/projects, receive services, select, approve. Company: fund, view public profiles, commercial features depending on plan. Admin: moderate/verify/suspend with an audit log. Ownership, role, plan, state and consent checks run on every server operation, including direct URL/API access. Deny by default; never trust identifiers or prices sent by the client.

## 3. Taxonomies and public catalogue
### CAT-01 (P0)
Initial professional categories: web/mobile development, graphic design/UX, communication/marketing, writing/translation, data/IT, management/administration, finance/accounting, training, other (moderated). Skills belong to a category; controlled tags, synonyms later. Causes: education, health, disability/accessibility, environment, poverty, inclusion, culture, international solidarity, other. Regulated professions require specific checks before opening in production.

### CAT-02 (P0)
Public navigation: home, missions, donated services, talents, non-profits, pricing, sign-in/sign-up. A single mission catalogue and a single canonical URL per mission. Filters: category, skill, cause, country, remote, duration, type, status, text search; sort by recent/relevance; server-side pagination, empty/loading/error states, resettable filters and shareable URL. Cards: title, non-profit, category, duration, location, status, compensation or planned budget, fundraising progress where relevant. Detail page: description, goal, deliverables, skills, dates, logistics, non-profit, status, allowed actions. Fundraising information is public so that people can donate; the early career view, dedicated filters and alerts about upcoming missions are Premium. Do not pretend to hide a public page from free users. No early access to applications.

## 4. Services offered by professionals
### SVC-01 — Creation (P0)
Fields: title 5–100 characters, category allowed by the plan, skills, description 50–5000 characters, explicit deliverables, exclusions, prerequisites, estimated duration in hours/days, delivery time, number of available slots, optional frequency, location mode, preferred causes, optional indicative (non-tax) value, optional image. Price must be zero. Draft/published/paused/archived; preview before publishing. Proposed initial limits: 3 active offers on Free, 10 on Premium; never limit completed donations. The owner can edit or archive without altering the terms of an already accepted collaboration (snapshot).

### SVC-02 — Non-profit request (P0)
A verified non-profit views an offer, describes its need, context, deadline and optional attachments/links; can attach a project in P1. The professional accepts/declines with an optional message. States pending/accepted/declined/withdrawn/expired. Atomic acceptance reserves a slot and creates a single collaboration. Declining/withdrawing releases the request; cancelling a collaboration releases the slot depending on availability. No double acceptance and no requests from a suspended organization. Both parties are notified.

## 5. Missions and non-profit projects
### MIS-01 — Publishing (P0)
A verified non-profit creates a standalone need or one linked to a project. Fields: title, summary, context, cause, category, required skills, desired level, deliverables and success criteria, estimated workload, duration, indicative start date, application deadline, location/remote, number of positions (1 in P0), internal contact, optional attachments, visibility, free or paid type. If paid: budget in cents, EUR currency in the MVP, compensation/fee breakdown, fundraising deadline, funding already secured (declared and verified where applicable). Duration and compensation are independent; free missions are usually short, paid ones usually long. No salary promise until funding is secured. Draft, preview, publish, edit, archive; a substantial change after applications notifies the people concerned; after funding, lock the budget and terms except through a controlled procedure.

### MIS-02 — States and transitions (P0)
Separate lifecycle (draft, published, assigned, in_progress, submitted, revision_requested, completed, cancelled, archived) and funding_status (not_required, seeking, secured, failed, refunded). Applications are open if published, the deadline is valid, a position is available, and funding_status is not_required or secured. Three visible derived categories: skill donation, mission to fund, funded mission. No duplication when funding completes. A funded mission that is already assigned stays viewable but closed to applications. The server recomputes permissions on every transition. Justified cancellation, audit and notifications; real refunds are out of MVP scope.

### PRJ-01 — Projects (P1)
Project = a group of independent needs: title, goal, description, cause, area, dates, aggregated beneficiaries, owning non-profit. Needs are created manually and published individually, progress is computed from completed needs, budget is aggregated without double counting. No general fundraising in P0: funding is allocated to one specific mission. A multi-mission sponsored programme is P2.

## 6. Applications and collaborations
### APP-01 (P0)
An eligible professional submits a motivation message, availability, optional links to past work, and accepts the mission terms. One active application per professional and mission (unique constraint). States pending/accepted/rejected/withdrawn. Withdrawal before selection; the owning non-profit reviews, accepts or declines. Transactional acceptance locks the mission, creates a collaboration, closes the other applications in P0 and notifies. Two concurrent acceptances cannot fill the same position. Nobody can apply to a seeking mission, even through the API. No automatic paid ranking of applicants.

### COL-01 (P0)
A collaboration is created from an accepted application or an accepted service request; it references the parties, the source, a snapshot of the deliverables, deadlines, status and history. Both parties see the tracking; start, comments, deliverable submission (HTTPS link or private file), version, date, description. The non-profit can request a justified revision or approve; the professional can resubmit. Justified cancellation that keeps the history; admin reporting. Milestone payments and real contracts are P2. No silent modification of an approved deliverable.

### REV-01 — Approval and portfolio (P0)
Approval by an authorised representative only; atomic transaction: state completed, single creation of a completed-work entry, factual certificate, notification. Portfolio: title, non-profit, dates, skills, summary, publishable deliverables with consent, status verified by the non-profit, declared hours and indicative value if provided. Never call a certificate a technical certification. Recommendation: a draft generated from facts (a deterministic template is enough); the non-profit can edit/approve/decline; reviews are optional and genuine, never automatically positive. Free: factual proof and history; Premium: detailed recommendation, export and advanced presentation. Approved reviews remain stored after a downgrade; access depends on plan and consent. Paying companies see the authorised recommendations of Premium profiles according to the proposed rule; no access to private deliverables. Right to report/correct a review; controlled deletion and audit. A repeated approval never creates a duplicate.

## 7. Funding
### FIN-01 (P0 simulation, P2 real)
Any individual or company can fund all or part of a seeking mission; guest visitors in the target product. Positive amount, same currency, capped at the remaining amount, summary of the allocated amount with fees shown separately, public/anonymous visibility choice for individuals. Company: recognition of confirmed contributions; official partnership and logo require mutual agreement. No guaranteed tax benefit. In the MVP an explicit “Simulate funding” button, no bank details, no real collection. Record the transaction with an idempotency key, funder, mission, amount, fees, currency, state pending/confirmed/failed/refunded, date, simulation flag. Only confirmed funding counts; amounts are computed in cents on the server, inside a transaction with appropriate locking or isolation to prevent overshoot and duplicates. At 100% of the budget, switch atomically to secured, open applications if the other conditions are met, notify. Partial funding unlocks nothing. A pledge does not count as secured funds. Show amount raised, remaining amount, history and deadline. If the deadline passes without reaching the goal, close the fundraiser and mark it failed; a refund policy must be defined before real money. No amount change after confirmation without an audited compensating operation.

### FIN-02 — Production (P2)
A regulated payment provider suited to the countries and flows; check KYC/KYB, beneficiaries, tax, contracts, provider status, fees, safeguarding of funds, refunds, chargebacks, sanctions and anti-fraud according to applicable obligations. Never hold funds on behalf of others without an appropriate framework. Signed and idempotent webhooks, accounting reconciliation, separation of funding/compensation/platform revenue. Funding already secured by a non-profit: proof and validation before secured. Tax receipts are the responsibility of authorised organizations under legal conditions. No real payment deployment before legal validation.

## 8. Subscriptions and business model
Prices and quotas below = configurable hypotheses, not market-validated. Non-profits stay free. No fee on donated services. No paid application priority. Unimplemented features are not sold as available.

| Professional | Free | Premium €4.99/month |
|---|---|---|
| Professional categories | 1 | 3 |
| Skills | 10 | 30 |
| Active offers | 3 | 10 |
| Applications to free/funded missions | reasonably unlimited | same |
| Mission funding | yes | yes |
| Factual portfolio | yes | yes |
| Career view of upcoming missions and alerts | no | yes |
| Detailed recommendations/export | no | yes |
| Advanced statistics and tracking | no | yes (P1) |

| Company | Discover €0 | Connect €14.99/month | Impact €39.99/month |
|---|---|---|---|
| Public profiles, projects, funding | yes | yes | yes |
| History, recognition, consenting partners | yes | yes | yes |
| Advanced search, favourite talents | no | yes | yes |
| Authorised recommendations | no | yes | yes |
| New contacts/month | 0 | 20 | 100 |
| Active job offers | 0 | 3 | 10 |
| Managers | 1 | 2 | 5 |
| Exportable reports, sponsored programmes | no | no | yes |
| Proposed coordination fee | 5% | 3% | 1% |

Contacts and job offers are P1/P2 and not needed for the P0 journey. Unlimited number of fundings on every plan, subject to anti-fraud checks. Individuals: optional contribution to platform fees in the target product. Sponsored programmes on quotation in P2. Real fees must cover payment/support/coordination costs; prices are not guaranteed.

### SUB-01 (P0)
Centralised plans and entitlements, subscription with plan, state, start/end, renewal, simulation flag. Plan changes via an explicit demo screen, logged; in production via a verified payment event, never through a plain client request. Downgrade: keep data and collaborations, block new items beyond the quota, let the user choose active items, delete nothing. Quotas computed server-side and resistant to concurrent access. Contact limits are per defined monthly period and per new distinct talent. API bypass tests. No real charge.

## 9. Dashboards and navigation
Professional: dashboard (active missions, delivered services, applications, notifications), profile, my services, explore, applications, collaborations, portfolio, opportunities (P1), settings/plan. Non-profit: dashboard (needs, applicants, collaborations, funding), organization profile, needs, projects (P1), service catalogue, requests, deliveries to review, partners, settings. Company: dashboard (confirmed amounts, funded missions, distinct non-profits, results), profile, explore missions, talents, favourites/contact (P1), funding, reports (P1), opportunities (P1), plan. Admin: verification, moderation, reports, audit (minimal UI in P0). Every indicator is computed from the database; no decorative numbers. Public: landing page, catalogues, detail pages, profiles, pricing, help/terms/privacy, auth, 404/403.

### NOT-01 / MSG-01
P0 persistent notifications: application, acceptance/decline, request, delivery, revision, approval, funding secured, plan change. Mark one/all as read, link to an authorised object, deduplication. P1 asynchronous messaging per collaboration, participants only, escaped text, reporting, pagination; no mandatory real-time chat. Separate email and in-app preferences; necessary transactional notifications kept separate from marketing.

## 10. Architecture and data
Proposal: Next.js App Router, strict TypeScript, React, Tailwind, custom accessible components, Neon PostgreSQL, Drizzle ORM, Better Auth, Zod, Vercel, Blob-compatible private storage, Playwright. Modular monolith; separate UI, business services, data access, auth/policies, validation. Server Actions or API with identical checks. No secrets on the client. Pinned stable versions and lockfile. Separate dev/test/production environments, versioned migrations, idempotent seed, `.env.example` without secrets. Never use an in-memory database as the source of truth.

### Logical model (UUID PKs, UTC timestamps, explicit FKs)
| Entity | Main fields/relations |
|---|---|
| users / auth tables | identity, unique email, sessions, verifications |
| professional_profiles | unique user_id, title, bio, availability, visibility |
| organizations | type association/company, identity, verification |
| organization_members | org_id, user_id, role, unique pair |
| categories / skills / causes | unique slug, label, active, parent category |
| profile_categories / profile_skills / profile_causes | FKs, unique pair |
| service_offers | professional_id, category, content, capacity, status |
| service_requests | offer_id, association_id, content, status |
| projects | association_id, goal, dates, status |
| missions | association_id, nullable project_id, content, budget_minor, currency, lifecycle, funding_status |
| mission_skills | mission_id, skill_id, unique pair |
| applications | mission_id, professional_id, message, status, unique pair |
| collaborations | source mission/application or service_request, parties, snapshot, status |
| deliverables | collaboration_id, version, link/storage_key, author, status |
| portfolio_entries | unique collaboration_id, professional_id, facts, visibility |
| recommendations | unique collaboration_id, text, approval, visibility |
| fundings | mission_id, donor_user_id or company_id, amount, fee, state, unique idempotency_key |
| partnerships | company_id, association_id, consent state |
| plans / subscriptions | entitlements, quotas, price, holder, period, state |
| favorites / watches | user_id, target, unique pair |
| notifications | user_id, type, object, read_at, deduplication key |
| messages (P1) | collaboration_id, sender_id, content, date |
| job_opportunities (P1) | company_id, title, content, state |
| audit_events | actor, action, target, date, minimised metadata |

Constraints: non-negative amounts, explicit currency, exclusive collaboration source, one position in P0, valid states, FKs and indexes on search/ownership/statuses/dates, uniqueness of business events. Transactions for selection, approval, funding and quotas. Soft delete where history is needed; deletion/anonymisation according to the retention policy. Never expose auth tables or private data through public DTOs. Bounded pagination (20 by default, max 100). Derived statistics are computed or cached with invalidation.

## 11. Non-functional requirements and standards
These references are design and verification targets, not certifications already obtained: OWASP ASVS level 2 as the production target, OWASP Top 10, WCAG 2.2 AA, GDPR and ISO/IEC 25010 software quality principles. Check applicable versions and local obligations before production.

### SEC — Security
- Authentication through a proven library, secure adaptive hashing, long passwords (proposed minimum 12 characters, maximum at least 64), allow password managers and paste, no arbitrary rotation. Admin MFA in production. HttpOnly cookies, Secure over HTTPS, appropriate SameSite; session rotation/revocation; CSRF protection on mutations.
- Systematic server-side authorization, IDOR/BOLA tests between accounts, separation of public/private data, no role escalation through mass assignment. Server-side Zod validation, parameterised queries, escaped content, no raw user HTML. CSP, HSTS in production, clickjacking protection, referrer policy, restrictive CORS.
- Distributed rate limiting on auth, applications, funding, messages and uploads; log abuse without secrets. Limit request sizes. Files: allowlisted MIME types/extensions, proposed max size 10 MB, signature check, random names, signed expiring access, malware scanning before production, never executed. P0 may be limited to validated HTTPS links with no server-side fetching to reduce SSRF risk.
- Secrets in server environment variables, rotation on leak, dependency and secret scanning, updates, no real data in the seed. Public errors without stack traces, with a correlation ID. Audit of plan changes, verifications, funding, approvals, suspensions. Tested backups and restores.

### PRIV — Privacy and compliance
Data minimisation, documented purposes, an appropriate legal basis for each processing activity, separate consent for marketing/visibility/recruiting, easy withdrawal. Privacy policy, record of processing activities, assessed processors and international transfers, rights of access/rectification/export/erasure/objection. Define retention periods before production (proposal: inactive drafts 12 months, technical logs 90 days, financial obligations according to applicable law). Never expose the identity of vulnerable beneficiaries. No sensitive profiling or discrimination in search/recruiting. Non-essential cookies subject to applicable consent. Account deletion revokes sessions and anonymises history where needed. Demo data clearly fictional. Incident procedure and regulatory notification where applicable.

### A11Y — Accessibility
WCAG 2.2 AA target: full keyboard navigation, visible and unobscured focus, skip link, landmarks, hierarchical headings, explicit labels, errors linked to fields, aria-live announcements for asynchronous states, contrast of 4.5:1 for body text and 3:1 for large text/components according to the criteria, no status conveyed by colour alone, text alternatives, 200% zoom, reflow at 320 CSS px, touch targets of at least 24 CSS px subject to exceptions (aim for 44), dialogs with managed focus, respect for reduced motion. Test with keyboard, screen reader and axe; no automated result is enough to certify compliance.

### UX — Interface quality
Mobile-first 320–1440+ px, usable mobile navigation, tables transformed or locally scrollable, no global horizontal scrollbar, multi-step forms when long, draft saving, confirmation before destructive actions, visual feedback and double-click protection, loading/empty/error/success states, understandable errors with a retry option. English UI, externalisable strings, localised dates/currencies, UTC storage, no business text baked into images. Original, sober and warm design, consistent components, no fake KPIs or fake testimonials presented as real.

### PERF — Performance and capacity
Production targets to be measured: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile; read API p95 ≤ 500 ms and mutation p95 ≤ 1 s excluding external services on a defined environment. Optimised images, lazy loading, pagination, indexes, avoid N+1 queries, cache only data compatible with privacy. Proposed initial test: 50 concurrent users on the main journeys, with no corruption or funding overshoot. Document device, network and test limits; never claim targets are met without measurements.

### REL — Reliability and operations
Atomic transactions, idempotency, conflict handling, bounded retries, no double assignment/funding. Production target: 99.9% monthly availability, RPO 24 h and RTO 4 h, to be confirmed against the hosting offer; automatic backups and restore drills. Structured logs, error/latency metrics, alerts, health check without secrets, rollback procedure for migrations and deployments. MVP: HTTPS deployment, post-deploy smoke test, logs and a documented recovery procedure.

### MAINT — Maintainability
Strict TypeScript, lint/format, testable business modules, consistent naming, reusable components, no duplicated access rules. CI: reproducible install, lint, typecheck, tests, build, tested migrations. README with getting started, variables, seed, demo accounts, architecture and limitations. Decision records (ADRs), review of sensitive changes, no blocking TODO on P0. Minimal dependencies and compatible licences. Keep test and production data separate.

## 12. API contracts and errors
Indicative interfaces (equivalent Server Actions accepted): GET /missions, GET /missions/:id, POST /missions, PATCH /missions/:id, POST /missions/:id/publish, POST /missions/:id/applications, POST /applications/:id/accept|reject|withdraw, POST /offers, POST /offers/:id/requests, POST /requests/:id/accept|reject, POST /collaborations/:id/deliverables, POST /collaborations/:id/validate|request-revision, POST /recommendations/:id/approve, POST /missions/:id/fundings/simulate, POST /subscriptions/simulate, GET /me/notifications. Every mutation checks session, role, ownership, state, plan and schema, then runs a transaction and audit where needed. Structured responses: stable code, localised message, fieldErrors, correlationId; 400 validation, 401 not signed in, 403 forbidden, 404 missing/not visible, 409 business conflict, 429 rate limited, 500 generic error. Allowlisted pagination and sorting. Never return another account's private data.

## 13. Acceptance criteria and tests
| ID | Verifiable scenario |
|---|---|
| AC01 | Each role can sign up, the profile is persisted, the redirect fits the role, signing back in works. |
| AC02 | Duplicate email and invalid data are rejected; user A cannot modify user B. |
| AC03 | Free cannot add a second category; Premium can add three but not four, including via the API. |
| AC04 | A verified non-profit publishes a free need that is visible in the catalogue after a refresh. |
| AC05 | A professional publishes an offer; a non-profit requests it; acceptance creates a single collaboration and reserves capacity. |
| AC06 | A free application is recorded; the non-profit accepts; a second concurrent acceptance is rejected. |
| AC07 | A third party cannot view a private deliverable or approve the mission. |
| AC08 | Submission, revision request, resubmission and approval work; the portfolio entry is created only once. |
| AC09 | An unapproved recommendation is invisible; Premium access and consent are checked server-side. |
| AC10 | A seeking mission is public but applications are refused, even through a direct request. |
| AC11 | Simulated partial funding persists; applications stay closed. |
| AC12 | Simulated full confirmed funding opens applications for Free and Premium, without creating a new mission. |
| AC13 | A duplicated funding request is idempotent; two concurrent funders cannot exceed the goal. |
| AC14 | A Free company can fund but cannot use the reserved recruiter contact; a downgrade keeps the history. |
| AC15 | Search, filters, pagination and empty states work with real database data. |
| AC16 | Keyboard navigation, forms and responsive layouts are tested at 320, 390, 768 and 1440 px. |
| AC17 | No exposed secret, no real payment, no fictional statistic outside the labelled seed. |
| AC18 | Production build, migrations on an empty database, seed and smoke test on the deployed URL succeed. |

Unit tests: entitlement calculation, transitions, amounts, quotas, portfolio. PostgreSQL integration: constraints, transactions, concurrency, ownership. Playwright E2E: professional/non-profit journeys, funding/company, permissions, errors. Accessibility: axe and manual. CI blocks on P0 tests, typecheck and build. The test report lists passes, failures and tests not run. Indicative target of 80% coverage of critical business modules, which does not replace the scenarios.

## 14. Demo and delivery
Seed: at least 3 verified fictional non-profits, 6 professionals across categories including Free/Premium, 2 companies, 6 services, 9 missions spread across the three categories, one completed collaboration and one partial fundraiser. Demo accounts documented without reusing real secrets. Demo: a non-profit posts a need, a professional applies, the non-profit accepts, the professional delivers, the non-profit approves, the portfolio entry appears; a company discovers talent and funds the rest of a mission, the status changes, a Free professional applies. Show refresh and persistence. Do not depend on an external AI service. Prepare backup data and a reset script restricted to the demo environment.

Build order: foundations/auth/DB → catalogue and profiles → publishing and applications → collaboration/approval/portfolio → funding/permissions → design polish/tests/deployment. If time is short, drop messaging, exports, projects and advanced recruiting before sacrificing the P0 journeys. Definition of Done: P0 criteria verified, no misleading button, reproducible migration, accessible deployment, explicit documentation and limitations.

## 15. Measuring success and risks
Indicators: rate of filled needs, median selection time, rate of completed missions, approval rate, recurring active professionals, secured funding vs goal, recurring funding companies, Premium conversion, recurring revenue and margin after costs. Do not equate the estimated value of donations with revenue or with measured social outcomes. Risks: marketplace cold start, deliverable quality, abuse of free work, availability of juniors, privacy, insufficient funding, competition, coordination costs, international regulation. Mitigate through short scope, clear deliverables, verification, moderation, local pilots, interviews with companies/non-profits, price validation and a dispute policy.

## 16. Open decisions
Name/brand/domains to check; proposed prices and quotas; exact visibility rules for recommendations; guest funding in the MVP or P2; rules for expired fundraisers and refunds; tax and contracts per country; payment provider; legal verification; costs and profitability; real SLAs. Because browsing projects is free for donors, the early career view must be the Premium feature rather than pretending to keep a public offer secret. No standard is declared certified and no feature is declared implemented by this PRD.

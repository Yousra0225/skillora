# Demo

All demo data is **fictional**: people's last names start with "Demo-" and organization names end with "(fictional)". Funding and subscriptions are **simulated**: no real payment ever takes place.

> Databases seeded before the English translation contain the original French demo content (for example "Démo-" names and "(fictif)" organizations). The seed script never overwrites existing data.

## Prepare the database
```bash
# .env.local must contain DATABASE_URL, DATABASE_URL_UNPOOLED and SEED_DEMO_PASSWORD
npm run db:migrate   # applies drizzle/0000 and 0001
npm run db:seed      # non-destructive: stops if the reference account already exists
```

The seed gives every demo account the password set in `SEED_DEMO_PASSWORD` (12 characters minimum). The password is **never committed**: choose your own for your local or demo database.

## Accounts (password: the value of `SEED_DEMO_PASSWORD`)
| Role | Email | Notes |
|---|---|---|
| Non-profit | asso@demo.skilldonation.test | verified (simulated), published missions, deliverables to review |
| Free professional | pro@demo.skilldonation.test | Free plan, visible quotas |
| Premium professional | premium@demo.skilldonation.test | Premium plan, career view |
| Discover company | entreprise@demo.skilldonation.test | funding, 5% fee |
| Others | pro2…pro19, asso1…asso7, entreprise1…entreprise4 @demo.skilldonation.test | entreprise1 is on the Connect plan, entreprise2 on the Impact plan |

The email addresses use the reserved `.test` domain and keep their original identifiers (`asso`, `entreprise`) so that they match databases that were already seeded.

Dataset: 20 professionals, 8 non-profits, 5 companies, 25 services, 30 missions. Among the missions: 12 skill donations, 8 partial fundraisers and 10 missions 100% funded. It also includes pending applications, ongoing/delivered/approved collaborations, portfolios, and recommendations that are approved or awaiting review.

## Suggested walkthroughs (3 to 5 min)
1. **Funding**: signed in as a company, open a "Mission to fund", then click "Complete (…)" and "Simulate funding". It becomes a "Funded mission" and applications open.
2. **Skill donation**: signed in as a non-profit, post a need. Signed in as a professional, apply. Back as the non-profit, accept, which creates the collaboration. As the professional, submit a link. As the non-profit, approve. The portfolio is updated and a recommendation draft is proposed.
3. **Service**: signed in as a non-profit, request a service. As the professional, Dashboard › Requests received › Accept.
4. **Quota**: signed in as a Free professional, publish a 4th service, which is refused. Activate Premium (simulation), then try again.

## Limitations to state honestly
- No email: email verification and password recovery are not available.
- Non-profit verification is simulated (`DEMO_AUTO_VERIFY`).
- Recruiter contact, email alerts, exports and multi-need projects are planned and not implemented.
- Deliverables are HTTPS links: no file is uploaded.

## End-to-end tests
The Playwright tests sign in with the demo accounts and **write to the database they run against** (missions prefixed with `[E2E]`). Run them only against a local or disposable database:
```bash
npm run dev                                   # in another terminal
E2E_DEMO_PASSWORD='<your SEED_DEMO_PASSWORD>' npm run test:e2e
```

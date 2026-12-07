# Skillora

**Talent creates impact. Impact reveals talent.**

Skillora is a platform for **donating skills and talent**. It connects **non-profits**, **professionals** and **companies**:

- **Non-profits** post concrete needs (a website, a visual identity, a grant application…).
- **Professionals** donate their skills, either through short missions or by offering free, well-defined services, and build a portfolio verified by the non-profits they help.
- **Companies and individuals** can fund longer, paid missions; applications open once a mission is 100% funded.

We start with skill donation: **short missions** posted by non-profits and carried out by volunteer professionals, then **longer missions** funded by companies.

## Background

Skillora started as an MVP built in a few days during an AI-assisted coding challenge ("vibe coding"). The first version was written with AI coding agents; the instructions they followed are still in `CLAUDE.md`, `AGENTS.md` and `docs/`.

The project is now **open source** and still under development. This repository is the public version of the MVP: the code, interface and documentation have been translated into English, and nothing sensitive is included. There are no credentials or real personal data, and all demo content is fictional.

## Live demo

A first MVP is deployed on Vercel: **<add the public URL here>**

In the demo:
- all organizations and people are **fictional**;
- funding and subscriptions are **simulated**, so no real payment ever takes place;
- organization verification is simulated, and there are no emails (no verification or password recovery).

## What works today

- Sign-up and sign-in with three account types: professional, non-profit, company
- Mission catalogue with filters: skill donations, missions to fund, funded missions
- Publishing missions, applying, accepting applicants
- Donated services that non-profits can request
- Collaboration tracking: deliverable links, revision requests, approval
- A verified portfolio and recommendation drafts that the non-profit reviews
- Simulated, idempotent funding, plus simulated plans with server-side quotas
- In-app notifications and a dashboard for each role

See [`docs/PRODUCT.md`](docs/PRODUCT.md) for the full product vision and [`docs/TASKS.md`](docs/TASKS.md) for what is done and what is planned.

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Neon) · Drizzle ORM · Better Auth · Zod · Playwright · Vercel

## Getting started

Requirements: Node.js 22+ and a PostgreSQL database (for example a free [Neon](https://neon.tech) project).

```bash
git clone https://github.com/Yousra0225/skillora.git
cd skillora
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # create the tables
npm run db:seed              # optional: fictional demo data
npm run dev                  # http://localhost:3000
```

All environment variables are described in [`.env.example`](.env.example). Demo accounts are listed in [`docs/DEMO.md`](docs/DEMO.md).

### Checks

```bash
npm run lint
npm run typecheck
npm test            # unit tests
npm run build
npm run test:e2e    # Playwright; needs a running server and a seeded, disposable database
```

## Contributing

Skillora is an open-source project and contributions are welcome: bug reports, ideas, code, design, translations and documentation.

**Every contribution goes through a pull request.** Fork the repository, create a branch, make your changes and open a pull request against `main`. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[MIT](LICENSE)

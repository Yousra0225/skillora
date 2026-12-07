# Contributing to Skillora

Thanks for your interest in Skillora! All contributions are made through **pull requests**: nobody pushes directly to `main`.

## How to contribute

1. **Open an issue first** for anything non-trivial (new feature, larger refactor) so we can agree on the approach.
2. **Fork** the repository and create a branch from `main` (`feat/short-description`, `fix/short-description`).
3. Make focused, reviewable changes. One topic per pull request.
4. Run the checks locally:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
   If your change affects a user journey, run the Playwright tests too (`npm run test:e2e`, see `docs/DEMO.md`).
5. **Open a pull request** against `main`. Describe what changed, why, and how you tested it. Add screenshots for UI changes.

## Commit messages

Commits follow the [Angular commit message convention](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md):

```
<type>(<scope>): <short summary>

<body: what changed and why (optional)>

<footer: BREAKING CHANGE: … / Closes #123 (optional)>
```

- **type** (required):
  - `feat`: a new feature
  - `fix`: a bug fix
  - `docs`: documentation only
  - `style`: formatting, no code change
  - `refactor`: a code change that neither fixes a bug nor adds a feature
  - `perf`: a performance improvement
  - `test`: adding or fixing tests
  - `build`: build system or dependencies
  - `ci`: CI configuration
  - `chore`: other maintenance
- **scope** (optional): the area affected, e.g. `missions`, `services`, `funding`, `auth`, `dashboard`, `db`, `ui`, `e2e`.
- **summary**: imperative, lowercase, no final period, 72 characters max (`add`, not `added` or `adds`).
- A breaking change starts its footer with `BREAKING CHANGE:` and a description.

Examples:
```
feat(missions): add a duration filter to the catalogue
fix(funding): prevent overshoot when two funders pay at the same time
docs(readme): explain how to seed the demo database
test(e2e): cover the service request journey
```

## Guidelines

- **Never commit secrets or real personal data.** Use `.env.local` (git-ignored) and keep `.env.example` names-only. Demo data must stay fictional and clearly labelled.
- Enforce authorization and validation on the server; never trust identifiers or amounts sent by the client.
- Keep the interface accessible (keyboard, labels, contrast) and responsive from 320 px.
- Database changes go through Drizzle migrations (`npm run db:generate`) and must be reviewed.
- Do not present a planned feature as working: label simulations and limitations explicitly.
- UI text and documentation are in English.

The project conventions are described in more detail in `docs/` (architecture, security, accessibility, testing).

## Reporting a security issue

Please **do not** open a public issue for security vulnerabilities. Contact the maintainer privately through GitHub instead.

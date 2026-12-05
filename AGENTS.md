# Shared agent contract
The objective is a functional, original MVP, not maximum code output. Follow CLAUDE.md and the relevant docs. These rules apply to every coding agent.
- Inspect repository and current changes before editing. Coordinate ownership; never modify another agent's files concurrently without agreement.
- Keep changes narrowly scoped, typed, testable and reversible. Prefer existing patterns and minimal dependencies.
- Do not invent requirements, credentials, API capabilities or test results. No hidden mock success, disabled checks or destructive commands.
- Validate input at trust boundaries; enforce authorization server-side; protect secrets.
- For UI changes inspect rendered desktop/mobile views and keyboard behavior. Follow the project-specific art direction, not a generic dashboard template.
- Report changed files, checks actually run, failures, limitations and next action. Update TASKS.md. Review agents should report findings before editing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

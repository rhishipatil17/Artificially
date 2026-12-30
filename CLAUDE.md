# Artificially

## Layout

The application is **not** at the repository root. It lives in `Website/` — a Next.js 16
(App Router) project called "Class Finder". Run every npm command from `Website/`. The
repository root holds only this file, `README.md`, and `.github/`.

`Website/README.md` has the full project layout and setup instructions.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Neon Postgres + Drizzle ORM ·
Better Auth (email/password + Google) · Cloudflare R2 · Resend · Tailwind CSS 4.
Node.js 20.9+ (22 LTS recommended).

## Commands

Run from `Website/`:

- `npm run typecheck` — `tsc --noEmit`. Run this after any TypeScript change. It is the
  cheapest way to verify your work and needs no environment variables.
- `npm run build` — production build. Requires the variables in `.env.example`.
- `npm run dev` — dev server.
- `npm run db:generate` / `db:migrate` / `db:push` — Drizzle migrations. Never run these
  against a real database unless explicitly asked.

There is no lint or test script. Do not invent one in a command. If linting or tests are
wanted, propose adding the tooling in its own PR.

## Next.js 16

`Website/AGENTS.md` is generated and re-added by `next dev` — do not delete its marked
blocks. Heed what it says: this Next.js version has breaking changes from what you may
know. Read the relevant guide under `Website/node_modules/next/dist/docs/` before writing
or changing Next.js code, and follow deprecation notices.

## Secrets and environment

- `Website/.env.example` documents every variable. Never commit a real `.env`.
- Never put a real secret, connection string, or API key in code, a workflow, or a PR body.
  Reference `secrets.*` in workflows instead.

## Repository conventions

- Default branch: `master`. Never commit or push directly to it.
- All changes go through a pull request: create a branch, push it, open a PR.
- Branch naming: `<type>/<short-description>` — e.g. `ci/add-typecheck`, `docs/expand-readme`.

## Pull requests

Every PR you open must:

- Begin the PR body with the standard attribution lines.
- Be assigned to `rhishipatil17`.
- Request review from `rhishipatil17`.
- Use an imperative-mood title under 70 characters.
- Explain what changed and why, and link the issue with `Closes #<n>` when there is one.

## Branch protection

This repo uses GitHub **rulesets**, not classic branch protection rules. Express any
protection change in ruleset options; do not propose classic branch protection rules.

## CI

Workflows live in `.github/workflows/`. Two rules specific to this setup:

- Do not pass `github_token: ${{ secrets.GITHUB_TOKEN }}` to `anthropics/claude-code-action`.
  GitHub does not fire workflows on commits made with the default token, so CI would never
  run on those pushes and a required status check would sit pending forever.
- Do not add a `paths:` filter to a workflow whose check is required by the ruleset. A
  skipped required check never reports, and the PR becomes unmergeable.

## Working style

- Be concise and actionable. Name GitHub settings exactly, with the path to reach them.
- Ask before anything irreversible: force pushes, branch or tag deletion, history rewrites,
  database migrations, or changes to repository settings.

# CLAUDE.md

Guide for developers (and Claude Code) working in this repo.

## What this is

**Tally**, a double-entry accounting platform with an AI copilot, built for the Spiich engineering assignment (brief: `README.md`).
All agreed decisions are in `docs/PLAN.md`. Read it before changing architecture, the data model or the UI.

- Plan deck: https://claude.ai/artifact/Lq5YwxkAKomCtvjoxiVFd2
- UI design: https://claude.ai/artifact/K2kFUUPjDF52moNLcp7BSV

## Repo layout (npm workspaces)

```
apps/
  web/            React UI (talks only to the gateway)
  accounting-api/ REST API; owns every accounting rule and the `ledger` schema
  ledger-mcp/     MCP tool server over accounting-api (read + draft tools only)
  agent-service/  LangGraph + Claude agent; owns the `agent` schema
packages/
  shared/         Shared types and Zod schemas
docs/
  PLAN.md         Agreed plan and decisions
```

A Caddy gateway (`:8080`) routes `/` → web, `/api` → accounting-api, `/agent` → agent-service, `/mcp` → ledger-mcp.
Internal service calls go directly over the Docker network.

## Commands

```
npm install            # install all workspaces
npm run docker:up      # whole system in Docker (build + start); open http://localhost:8080
npm run docker:down    # stop it
npm run docker:logs    # follow container logs
npm run dev            # web app only, with hot reload, on :5173 using the mock API
npm run db:migrate     # apply accounting-api migrations to Postgres (localhost:5433)
npm run build          # build every workspace that has a build script
npm run test           # test every workspace that has tests
npm run typecheck      # tsc --noEmit in every workspace
npm run lint           # ESLint; lint:fix to auto-fix
npm run format         # Prettier write; format:check to verify
```

Run one workspace: `npm run <script> -w @spiich/<name>` (e.g. `-w @spiich/accounting-api`).
Add a dependency to one workspace: `npm install <pkg> -w @spiich/<name>`.
Docker: `apps/web/Dockerfile` builds the app and serves it with Caddy (port 80 in the container). Build context is the
repo root because npm workspaces need the root lockfile. Until the APIs exist, the built app still uses the mock API.

## Frontend (`apps/web`)

Server state in React Query; global UI state in Zustand (only what several screens share); filters in the URL.

```
src/
  app/          providers, router, React Query client, MSW start
  pages/        thin route files, no logic
  api/<domain>/ HTTP service functions, cache keys, React Query hooks, types (mirrors the backend)
  features/<f>/ components/, hooks/, store/, types.ts, constants.ts, index.ts
  components/   ui/ (shadcn), layout/, common/
  hooks/        generic hooks
  lib/          money/, dates/
  mocks/        MSW handlers and fixtures, mirrors api/
```

- Components never call `fetch`; they use hooks from `api/`.
- Import another feature only through its `index.ts`.
- Data hooks live in `api/<domain>/`, feature logic hooks in `features/<f>/hooks/`, generic hooks in `src/hooks/`.
- `useEffect` only to sync with something outside React. Never for fetching, derived values or user actions.
- Money in the browser: amounts arrive as strings; never do arithmetic on JS numbers.

## Accounting rules (never break these)

- Every transaction is one journal entry with 2+ lines. Each line is one account plus a debit **or** a credit, positive.
- Total debits must equal total credits; Postgres enforces it.
- Money is `NUMERIC(19,4)` in the database. Never use floating point for money.
- Posted entries are immutable. Corrections are reversing entries.
- Account balances are computed from lines, never stored.
- Normal balances: assets and expenses = debits − credits; liabilities, equity and revenue = credits − debits.
- Foreign-currency lines store the exchange rate used.

## Service boundaries

- Only `accounting-api` touches the `ledger` schema. Only `agent-service` touches the `agent` schema.
- `ledger-mcp` never touches the database and has no tool that posts entries.
- The AI only creates drafts. A user confirms before anything is posted.
- Only `agent-service` holds the Claude API key.

## Code structure

- Inside each service, keep three layers apart: domain folders hold the rules (`entries/`, `reports/`, `recurring/`),
  the HTTP layer holds routes and request/response shapes, and `db/<feature>/` holds the queries, one exported
  function per file. Keep that split when adding a feature.
- Packages export `./src/index.ts` directly: no build step, imports use `.ts` extensions (NodeNext).
- In `agent-service`, the Claude model is named once (in its `llm/` module). Agent logic and the LangGraph wrapper
  meet at an interface; neither imports the other's internals.

## Coding guidelines

Enforced by `eslint.config.mjs` and `.prettierrc.json` (120 columns, 2 spaces, double quotes, semicolons, trailing
commas `es5`). TypeScript is strict; each workspace's `tsconfig.json` extends `tsconfig.base.json`. React hook rules
apply to `apps/web`.

- **At most 3 parameters.** More becomes one object parameter with a named type.
- **No functions defined inside functions.** Helpers go at module scope, even when used once. Inline callbacks
  (`map`, `filter`, event handlers) are fine.
- Unused variables are errors; prefix intentionally unused arguments with `_`.

Conventions:

- **A file is named after what it exports**, and exports one concern: `postEntry.ts` exports `postEntry`.
- **Functions start with a verb** (`buildTrialBalance`, `isBalanced`); a noun names a value.
- **Arrow functions** (`export const doThing = (...) => ...`); classes only where state and identity matter.
- **Types live in a `types.ts`** next to the code, not inline.
- **No magic values.** Numbers, strings and regexes go in `constants.ts` with a name.
- **Plain control flow.** An `if` over `??=` or a nested ternary.
- **Comments are one line at most**, and only when the code cannot say it.

## Errors and logging

- Errors in background work (recurring generation, anomaly scans) are caught and logged per item: one failure must not
  stop the rest of a run.
- AI failures become a clear message; the manual entry form always keeps working.
- Log lines start with a feature tag: `[entries]`, `[recurring]`, `[anomalies]`, `[agent]`.

## Configuration

`.env` files sit next to each app; start from the committed `.env.example`. Each feature reads its settings in a
`<feature>Config.ts`, with defaults in its `constants.ts`. Secrets (`ANTHROPIC_API_KEY`, database URLs) never go in
code or commits.

## Testing

| Tier        | Runs                                      | Needs                                         |
| ----------- | ----------------------------------------- | --------------------------------------------- |
| unit        | `tests/**/*.test.ts`                      | nothing                                       |
| integration | `tests/integration/**/*.integration.ts`   | Postgres (a separate test database)           |
| eval        | AI cases (the README's example prompts)   | real model; slow and costs money; prints a score |

- `tests/` mirrors `src/`; integration tests go under `tests/integration/<feature>/` with their own `helpers/`.
- **Unit:** pure rules (balancing, normal balances, report totals, formatting). Mock dependencies; agent tests use a
  fake Claude client.
- **Integration:** real Postgres and real migrations; fake only the edges (Claude, MCP for agent tests). Tests that use
  the real model assert that the machinery worked (a draft was created, a row was saved), never exact wording.
- **Isolation:** test files run in parallel against one database, so give each file its own id prefix and clean its
  rows in `beforeEach`/`afterAll`.
- **What to test:** every accounting invariant above, each flow a user can trigger (post, reverse, confirm a draft),
  and failure paths wherever a retry or duplicate is possible.

## Migrations

Schema lives in `apps/accounting-api/src/db/schema/*.ts` (Drizzle). Change it, run
`npm run db:generate -w @spiich/accounting-api`, and commit the SQL plus `meta/`. Triggers and seed data are custom
migrations (`db:generate -- --custom --name <name>`). Only two triggers exist: a posted entry balances (deferred to
commit) and posted entries are read-only. Post an entry by inserting it as a draft, adding its lines, then setting
`status = 'posted'` in the same transaction. One migration per schema change, committed with the code. If two branches each add a migration with the same number,
whichever merges second regenerates its migration on top of `main`.

## Before calling a change done

`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`. CI (`.github/workflows/ci.yml`) runs the same
four on every pull request. Node version: `.nvmrc`.

## Working agreements

- Work on feature branches and open a PR; don't commit to `main` directly.
- The project owner decides how the code should work. Confirm before starting each step.
- When a decision changes, update `docs/PLAN.md` in the same PR.

# CLAUDE.md

Guide for developers (and Claude Code) working in this repo.

## What this is

A double-entry accounting platform with an AI copilot, built for the Spiich engineering assignment (brief: `README.md`).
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
npm run build          # build every workspace that has a build script
npm run test           # test every workspace that has tests
npm run typecheck
npm run lint
```

Run one workspace: `npm run <script> -w @spiich/<name>` (e.g. `-w @spiich/accounting-api`).
Add a dependency to one workspace: `npm install <pkg> -w @spiich/<name>`.
Docker Compose setup comes in Day 1.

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

## Working agreements

- Work on feature branches and open a PR; don't commit to `main` directly.
- The project owner decides how the code should work. Confirm before starting each step.
- When a decision changes, update `docs/PLAN.md` in the same PR.

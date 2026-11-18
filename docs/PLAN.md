# Project plan and decisions

Product name: **Tally** (the books always tally).

Everything agreed so far, so we don't re-discuss it. Source brief: `instruction.md`.

- Plan deck: https://claude.ai/artifact/Lq5YwxkAKomCtvjoxiVFd2
- UI design canvas: https://claude.ai/artifact/K2kFUUPjDF52moNLcp7BSV

## 1. What we're building

A double-entry accounting app with an AI copilot. Four parts:

1. **Ledger engine**: chart of accounts, balanced journal entries, reversals, multi-currency, recurring recurring transactions.
2. **Reports**: trial balance, income statement (P&L), balance sheet, account ledger with running balance, all date-filtered.
3. **AI**: plain-English entry, account suggestions that learn from corrections, anomaly alerts, insights chat on real data.
4. **React UI**: dashboard, accounts, entries, transactions, reports, alerts, chat, recurring.

Out of scope: authentication, deployment beyond Docker Compose.

## 2. Architecture

```
browser / Claude / ChatGPT
        │
   gateway (Caddy :8080)
   ├─ /        → web (React)
   ├─ /api/*   → accounting-api ──► Postgres (ledger schema)
   ├─ /agent/* → agent-service ──MCP──► accounting-mcp ──► accounting-api
   └─ /mcp     → accounting-mcp
                 agent-service ──► Claude API
                 agent-service ──► Postgres (agent database)
```

| Service            | Job                                                                           | Rules                                                                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **gateway**        | Single entry point; routing only (Caddy config, no custom code)               | Only published port. Must not buffer streams (SSE chat, MCP). Place for auth/rate limits later                                                                     |
| **web**            | React UI                                                                      | Talks only to the gateway                                                                                                                                          |
| **accounting-api** | Owns every accounting rule; the only service that touches the `ledger` schema | Works fully without AI. Also runs recurring generation                                                                                                             |
| **accounting-mcp** | MCP tool server over accounting-api (Streamable HTTP)                         | Read-only and draft-only tools; **no tool can post**. Calls accounting-api over HTTP, never the DB. Same server is used by our agent, Claude Desktop/Code, ChatGPT |
| **agent-service**  | Mastra agent + Claude; serves HTTP to the web app                             | MCP client of accounting-mcp. No ledger DB access. Only service with the Claude API key. Also finds anomalies and keeps the alerts in its own database             |
| **postgres**       | One instance, two schemas: `ledger` and `agent`                               | Each schema owned by one service                                                                                                                                   |

- Internal calls go directly over the Docker network, not through the gateway.
- Shared types and Zod schemas in `packages/shared`.
- One `docker compose up` starts everything, runs migrations, seeds the default chart of accounts.

### Why the MCP server exposes tools (not our agent)

- One model reasons per request (no model-calling-model), clients see raw tool results, easy to test.
- Account suggestions come from the agent (`suggest_accounts`, an agent-service tool over the read tools and the user's profile), not from a separate API, so the manual form and Add with AI share one source.

### MCP tools

- Built: `list_accounts`, `search_transactions`, `get_transaction`, `get_trial_balance`, `get_income_statement`, `get_balance_sheet`, `get_account_ledger` (read only), `create_draft_entry` (draft only).
- Stateless Streamable HTTP on Express (official MCP TypeScript SDK); calls accounting-api only, forwarding the caller's token and correlation id.
- Exposing `/mcp` publicly would need OAuth or an API key first (not needed for the assignment).
- **Service credentials:** services call each other with one shared secret, `ACCOUNTING_API_KEY` (`X-Accounting-Api-Key`), plus the user they act for (`X-User-Id`), never a browser's token. accounting-api trusts `X-User-Id` only with the key; a wrong key is 401, the key without a user 400. agent-service calls accounting-mcp this way, and accounting-mcp passes it on; an outside MCP client without the key keeps using its own token (or the demo user), so it can't act for someone else. `GET /internal/users` (key only, outside `/api`, so the gateway never exposes it) lists every user.
- **Nightly anomaly checks** run for every user from `/internal/users`, one at a time; a user already checked that day is skipped, and one failure is logged without stopping the rest.
- **Check after posting:** every successful post (new entry, posted draft, reversal) asks agent-service for a check, not awaited. It waits `ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS` after the user's last post, per user, then runs it (trigger `posted`). The default is 0, so an alert shows within the demo; raise it to give a batch of posts one check (the e2e stack uses 3 seconds). If one is already running it tries again after at least 5 seconds, so the new posts are still checked. While a check runs, the bell, the Alerts card and the Alerts page show a spinner.

### Agent service

- **Framework:** Mastra (`@mastra/core` Agent, `@mastra/memory` + `@mastra/pg`, `@mastra/mcp` client). Model via Mastra's router (`anthropic/<model>`), set once in `llm/`; default `claude-sonnet-5` (`AGENT_MODEL`).
- **Database:** its own `agent` database and `agent_service` login in the same Postgres; it can't connect to the accounting databases. Mastra creates its tables there (`mastra_threads`, `mastra_messages`, `mastra_resources`, …).
- **Conversations:** one conversation = one Mastra thread (resource = user id, `metadata.type` = `entry` | `chat` | `suggestion`). No separate conversations table. The API maps threads and messages to `@spiich/shared` types, so the web never sees Mastra.
- **Memory:** last 20 messages of the thread; working memory per user, a strict schema (`workingMemorySchema`: account nicknames, a counterparty's usual accounts, preferences) that Mastra validates on every update, so no amounts, dates, entry numbers or statuses can be stored. Both prompts say anything in the user's records is looked up with tools every time, even if remembered.
- **Claims check:** after each answer streamed, one verifier call (shared `createClaimsVerifier`, a structured call) lists the statements the evidence doesn't back: figures, dates, accounts or facts that aren't in this reply's tool results, the user's messages or the recent history (never the agent's own earlier answers), or are attached to the wrong thing; a `calculate` result counts only when its inputs are in the evidence. The stream says `verifying` ("Checking against your records…"), then sends a `verification` (the unbacked claims, or "couldn't be checked" when the verifier fails) shown as a ⚠ box under the answer and saved per answer (`answer_verifications`), so a reopened chat shows it again. The anomaly judge's reason goes through the same verifier. It replaced a regex check that matched 3+ digit numbers. Semantic recall over embedded past conversations comes next (pgvector + local embeddings).
- **Tools:** accounting-mcp's tools (loaded per reply, carrying the user's token and correlation id), `ask_user`, which ends the turn so the user's answer is the next message, and `suggest_accounts`, which ends the turn with the suggested accounts. No tool posts.
- **Limits:** `AGENT_MAX_STEPS` model calls per reply (default 6; a stop rule after `ask_user` or `suggest_accounts` always comes with the step limit), `AGENT_MAX_OUTPUT_TOKENS` per call, `AGENT_TIMEOUT_MS` per reply, MCP call timeout. A client that disconnects stops the reply.
- **Errors:** model failures are classified (rate limited, overloaded, context too long, timeout) into a clear message plus correlation id; a failing tool becomes a result the model explains. `ANTHROPIC_API_KEY` is required (the service won't start without it; CI uses a repository secret).
- **Replies stream over SSE** (one POST per message, events: `text`, `tool`, `question`, `draft`, `suggestion`, `result`, `error`, `done`); no WebSockets.
- **Chat (Ask AI) is read-only:** a `chat` conversation gets its own prompt and no `create_draft_entry`; recording something is done in New entry. Ask AI lists only `chat` conversations; `entry` ones stay stored for history and learning.
- **Results come from the API:** entries a search found and reports are sent as a `result` event and shown under the answer (a card linking to each entry, or the Reports page's own table with "Open in Reports"), so the numbers on screen are the API's. Answers render as Markdown. The chat never does arithmetic itself: totals come from the report tools, and any other sum, difference, % change or average from the agent's `calculate` tool (exact, big.js), so comparisons like "this quarter vs last" are backed by a tool result.
- **Account suggestions (manual form):** once the description stops changing (800 ms, 3+ characters) the form starts a `suggestion` conversation and sends it; the agent reads the user's profile, searches posted entries and lists accounts (no draft, ask or calculate tools), then calls `suggest_accounts` with each line's account, side and reason. The reply streams a `suggestion` event; accounts no tool returned in that reply are dropped. The form shows "Suggested accounts" with Apply (fills the lines; one typed amount goes on both sides of a one-debit, one-credit suggestion); a failure shows nothing and the form keeps working. Same description reuses the answer for 5 minutes; typing again cancels the request. Suggestion conversations never show in any history.
- **Learning from corrections:** posting an Add with AI draft whose accounts or sides the user changed (amounts, text or line order alone don't count) sends `POST /agent/conversations/:id/corrections` with the description and the accounts as posted ("6550 Contractors"), after the post succeeded and without waiting for it. agent-service checks the conversation is the caller's, finds the counterparty with a structured call (the whole description when that fails), and saves "Dr … / Cr …" under it in the user's profile, replacing what was saved for that counterparty; a profile it can't read is never overwritten. The profile goes into every prompt, so the next draft and the manual form's suggestion use the user's accounts; the entry prompt says those beat its own guess. Corrections of the manual form's suggestions are not learned yet.
- **Feedback on replies:** 👍/👎 under every finished reply in Ask AI and Add with AI; a 👎 then asks what was wrong (optional). One rating per user and reply in `message_feedback` (agent database), replaced when rated again; the question and answer stay in Mastra's messages. The stream's `done` carries the reply's id, and the history returns each reply's rating. Next: turning 👎 replies into eval cases for review.
- Drafts store `source_conversation_id` (audit trail; planned).

### Anomaly detection

- **Finder + judge, no rules:** whether a repeat is a mistake depends on what it is (rent monthly is normal, groceries twice on one day may not be), so Claude decides. The **finder** is an agent with read-only tools and `calculate`; code hands it every posted entry of the last 30 days, the chart of accounts, the dismissed alerts and the user's profile (read only). Its first step must call a tool and its last answers without tools. A second small call turns its answer into the findings schema.
- **Verify (code):** a finding must name entries the finder was given or a tool showed; a duplicate must name its other copy. Invented entries never reach the judge.
- **Judge:** one structured call per finding (`createStructuredCall`, no tools) with the entries and the account's history fetched by code; it confirms or rejects and writes the reason the user sees. A reason with figures not in its evidence is kept, marked ⚠ and made low severity.
- **Storage (agent database):** one alert per entry and type; a duplicate pair is stored once whichever copy is named first; a dismissed alert stays dismissed; an alert whose entry is reversed is resolved at the next check. `anomaly_detection_runs` keeps every check (trigger, status, counts per step, failure reason); the database allows one running check per user and one scheduled run per user per day.
- **When:** nightly at `ANOMALY_DETECTION_HOUR_UTC` (skipped if the day was already checked) and on "Check now". There is no login yet, so the schedule checks the demo user.
- **Where:** a compact alerts card on the dashboard, the bell's open count, the Alerts page (filter, details, Not an anomaly) and Ask AI's `list_anomalies` (reads the stored alerts). Alerts are ordered most serious first, then newest.

Endpoints:

| Endpoint                                      | Purpose                            |
| --------------------------------------------- | ---------------------------------- |
| `POST /agent/conversations`                   | Start a chat or entry thread       |
| `GET /agent/conversations?type=`              | List the user's conversations      |
| `GET /agent/anomalies?status=`                | The user's alerts                  |
| `POST /agent/anomalies/:id/dismiss`           | Not an anomaly, with a note        |
| `POST /agent/anomalies/detection-runs`        | Check now                          |
| `GET /agent/anomalies/detection-runs/current` | Running, or last check failed      |
| `GET /agent/conversations/:id/messages`       | A conversation's history           |
| `POST /agent/conversations/:id/messages`      | Send a message, stream reply       |
| `POST /agent/conversations/:id/confirm`       | Post a reviewed AI draft (planned) |
| `GET /agent/health`                           | Health check                       |

### Dashboard and live updates

- **Cards:** key figures (cash, revenue, expenses, net income; this month so far vs the same days last month, cash vs last month's close, with a 6-month sparkline), biggest change with "Ask AI about this", trends (revenue vs expenses, cash in vs out, expenses by account), accounts at a glance, cash at month end, where the money goes, alerts, health (runway, margin, owed either way, drafts), year to date, recent activity and Add with AI. A green "Records balance: debits = credits" badge comes from the trial balance.
- **Computed on demand** from posted lines in Postgres `NUMERIC` (no schedule, no stored figures). Split endpoints so each card loads and fails on its own: `GET /api/dashboard/summary`, `/trends?months=6`, `/accounts`; recent activity reuses `GET /api/entries`, alerts `GET /agent/anomalies`. Cash is the 19xx accounts, owed to you 15xx (BAS).
- **Live updates over SSE:** change notices only, never figures; the app marks the matching queries stale and refetches. `GET /api/dashboard/events` (`ledger.changed`, while the dashboard is open) and `GET /agent/anomalies/events` (`anomalies.changed`, on every page, for the bell). Each service owns its stream, so neither reads the other's database.
- **Notices go through Postgres `NOTIFY`**, sent inside the write's transaction: delivered only after commit, and every instance of a service hears them, including the one holding the user's stream. One `LISTEN` connection per instance (`ChangeListener`, `@spiich/db`) forwards a user's notices to that user's open streams. A keep-alive every 25s; after a dropped stream the app reconnects and refreshes once. This replaced polling while a detection run is going.
- Charts are Recharts, generic in `components/charts` (callers pass labels and series).

### Chart of accounts

- **API:** `GET /api/accounts` (with `includeArchived`; each account says whether entries use it, `hasEntries`), `POST`, `PATCH /:id` (code, name, type, parent), `POST /:id/archive` and `/restore`. No delete: archiving retires an account and keeps its history, so old entries and reports still show it.
- **Rules:** code and type lock once any entry (draft or posted) uses the account; the currency is set on creation. A parent is active, of the same type, and outside the account's own branch; an account with sub-accounts keeps its type. Archive needs a zero balance and no active sub-accounts; restore needs an active parent. Checks run on locked rows inside the transaction, so they can't race an entry or another change.
- **Tree:** sub-accounts sit under a parent (`parent_id`); reports and balances don't roll children up: each account is its own row, in code order. The demo seed has sub-accounts under 1930, 5420 and 6550 (`0008_seed_demo_sub_accounts`).
- **Web (`/accounts`):** grouped by type, sub-accounts indented with ↳ and a count on the parent, search and "Show archived" in the URL, each account opens its own page (`/accounts/new`, `/accounts/:id`, with breadcrumbs) to add or edit (locked fields greyed, with the reason) and archive or restore. Balances stay in the reports; the page links to the account's ledger. One cached account list (archived included) serves every page; pickers filter archived accounts out.
- **Account type under its name** wherever one account is shown on its own (entry lines, transaction detail, ledger title); pickers group by type.

- **Accounts in another currency:** an entry has one currency and one rate to SEK; each line's account must be in that currency or SEK, so a EUR account only ever receives EUR. Reports stay in SEK (every line × its entry's rate), and an account in another currency also shows its balance in its own currency (`ownBalance`, the sum of its lines, no conversion): under the SEK figure in the trial balance, balance sheet and income statement, and for each line and the running balance in its ledger. No revaluation at today's rate.

### Recurring transactions

- **Recurring transactions** (`recurring_transactions` + lines in `ledger`): description, currency (no rate), lines (balanced when saved), frequency (weekly, monthly, yearly), start date, optional end date, next run date, paused or not. No delete: pause and resume.
- **Exchange rates come from the stored rates, never from the user or the AI:** an entry in another currency takes the rate in `exchange_rates` on its date (the latest `effective_date` on or before it), and it is saved with the entry; the request has no rate. No stored rate on that date is a 422 on `currency`. Posting a draft keeps the rate it was saved with. The form shows the rate read-only (`GET /api/exchange-rates/latest?currency=&date=`) with the total in SEK. Live rates from a provider and a screen to manage them are future work.
- **Exchange rate per run:** a draft in another currency takes the rate in effect on its run date from `exchange_rates` (the latest `effective_date` on or before it, per currency pair) and stores it as used. Saving such a recurring transaction needs a rate today (422 on `currency` otherwise); a run without one is skipped and tried again. Demo rates into SEK are seeded (`0011_seed_exchange_rates`: USD, EUR, GBP).
- **Runs save drafts, never posts:** each run saves a draft linked to its recurring transaction (`journal_entries.recurring_transaction_id`, unique per recurring transaction and date, so a run is never repeated); the user reviews and posts it in Transactions → Drafts. Monthly and yearly runs keep the start date's day of the month (the last day when the month is shorter).
- **Schedule (accounting-api):** at start-up and every hour (`RECURRING_ENABLED`, `RECURRING_INTERVAL_MS`), every due recurring transaction in its own transaction on the locked recurring transaction; a failure is logged and skipped. Missed dates are caught up (at most 24 per run). Creating, editing or resuming a recurring transaction saves anything already due at once.
- **Edits** replace the whole recurring transaction and apply from today on; drafts already saved stay. Resuming skips the runs missed while paused.
- **API:** `GET/POST /api/recurring`, `PUT /:id`, `POST /:id/pause` and `/resume`. **MCP:** `list_recurring_transactions` (read only) for Ask AI and the anomaly agent, so an expected repeat isn't flagged.
- **Web (`/recurring`):** the list (amount, frequency, next draft, status, pause or resume) and its own page per recurring transaction (`/recurring/new`, `/recurring/:id`) reusing the entry form's fields and lines plus the schedule; drafts it saved show "Recurring" in Transactions and link back. Demo seed `0010_seed_demo_recurring`: rent, design and code tools and groceries (starting after today, since the history has their runs so far) and cloud hosting, a design contractor retainer and GitHub and CI (from today, so their first drafts are the newest entries at start-up).

### Stack

TypeScript everywhere · Express 5 · Zod · PostgreSQL · Mastra + Claude · MCP TS SDK · React + Vite · Vitest · Caddy · Docker Compose.

## 3. Data model (`ledger` schema)

| Table                    | Holds                                                                         |
| ------------------------ | ----------------------------------------------------------------------------- |
| `accounts`               | code (unique), name, type, parent, currency, archived                         |
| `journal_entries`        | date, description, status (draft/posted), reverses_id, source_conversation_id |
| `journal_lines`          | entry, account, debit or credit, currency, exchange rate                      |
| `recurring_transactions` | lines, frequency (weekly/monthly/yearly), next run date                       |

`agent` database (agent-service only): Mastra's thread, message and working-memory tables, plus agent-service's own `anomalies` (alerts, with a snapshot of the entries they name) and `anomaly_detection_runs` (one row per check), as Drizzle migrations.

Rules enforced in Postgres:

- Money as `NUMERIC(19,4)`, never floats.
- CHECK: a line is debit XOR credit, positive.
- Deferred trigger: total debits = total credits per entry.
- Posted entries can't be updated or deleted; fix with a reversing entry.
- No balance column on accounts: balances are always computed from lines.
- **Reports** count posted entries only, convert each line with its entry's saved rate, and sum in `NUMERIC` without rounding, so debits still equal credits after converting; amounts are rounded to 4 decimals only when sent. No closing entries: all profit up to the balance sheet date shows as current earnings in equity. Trial balance and balance sheet take one `asOf` date (default today); the income statement takes `from`–`to` (default the 1st of this month to today); the ledger takes a period (same default, with an opening balance for everything before) and pages, with a running balance from a window function. Accounts with a zero balance are left out. The income statement comparison period is left to the UI.

## 4. Double-entry rules (as agreed)

- Every transaction = **one journal entry** with **2+ lines**. Each line = one account + one side (debit or credit). Total debits = total credits.
- "Account" means a category (Rent is an account), not a bank account.
- Debit/credit = left/right, not plus/minus. Effect depends on account type:

| Account type               | Debit     | Credit    | Balance =        |
| -------------------------- | --------- | --------- | ---------------- |
| Asset, Expense             | increases | decreases | debits − credits |
| Liability, Equity, Revenue | decreases | increases | credits − debits |

- Bank statements use the opposite wording (bank's own books); in our books the bank is an asset.
- Ordering: chart of accounts and reports list Assets (1xxx), Liabilities (2xxx), Equity (3xxx), Revenue (4xxx), Expenses (6xxx). Inside an entry, debit lines come first.

Worked example, "pay rent 2000" (paid from Checking):

| Account               | Debit | Credit |
| --------------------- | ----- | ------ |
| 6000 Rent (expense)   | 2,000 |        |
| 1010 Checking (asset) |       | 2,000  |

- DB: 1 row in `journal_entries`, 2 rows in `journal_lines`, nothing in `accounts`.
- Transactions list: **1 row**. Two account balances change: Checking −2,000, Rent +2,000.
- Dashboard cash, expenses and net income update; trial balance totals unchanged (both still equal).

## 5. UI design

Look: navy sidebar, warm off-white background, orange only for AI and alerts, Space Grotesk headings, Inter text, tabular digits, 44px touch targets, works at phone width. Profile + notifications at the **top right** of every screen (shared component).

Screens on the canvas:

| Screen             | Contents                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard          | See "Dashboard and live updates" in section 2                                                                                                                                                                                                                                                                                                                                                           |
| New entry (AI)     | Conversation with clarifying question; editable draft with Balanced check, "Why these accounts", Confirm & post; out-of-balance state; "correction learned" state; AI/manual switch                                                                                                                                                                                                                     |
| New entry (manual) | Foreign currency with the stored rate shown read-only, EUR and USD columns; empty-form behaviour                                                                                                                                                                                                                                                                                                        |
| Transactions       | Search, filters, status, pagination, detail panel with Reverse entry (an anomaly note there is planned)                                                                                                                                                                                                                                                                                                 |
| Reports            | Overview of tiles with each report's key figure; one page per report (Trial balance, Income statement, Balance sheet, Account ledger) with breadcrumbs, quick ranges, date fields that show the dates the report used ("(default)" when not chosen) and never allow a period that ends before it starts, a side panel (balance check, ask AI) and drill-down from an account to its ledger to the entry |
| Ask AI             | Past conversations, answers showing the tool used, links to entries                                                                                                                                                                                                                                                                                                                                     |
| Accounts           | Grouped tree, Edit/Archive per row, add-account form                                                                                                                                                                                                                                                                                                                                                    |
| Recurring          | Drafts ready to post, recurring transactions list, new-recurring transaction form with next runs                                                                                                                                                                                                                                                                                                        |

Display rules: user never needs to think in debits/credits. Lists show one amount plus "Dr X · Cr Y"; entry form shows Debit/Credit columns and Balanced/Out of balance; reports show plain positive amounts.

### UI still to do (waiting for confirmation)

1. Error, loading and empty states screen (incl. AI unavailable fallback).
2. Entries with 3+ lines in lists ("Split · 3 accounts").
3. Ledger labels by account type (not "money in" for every account).
4. Unusual balances shown negative and flagged (e.g. overdrawn bank).
5. Up/down effect hints per line in the entry form ("Rent ↑ 2,000 · Bank ↓ 2,000").
6. Reversal details (swapped sides, link to original).
7. "Pay rent 2000" flow incl. possible double-rent alert.

## 6. Frontend (`apps/web`)

### Agreed

- **Server state:** React Query (`@tanstack/react-query`). No `useEffect` data fetching.
- **Client state:** Zustand, only for the few global UI things (entry draft across AI/manual, chat stream in progress, toasts). Filters live in the URL; form inputs in the form library.
- **Real API only.** Screens call accounting-api through the gateway (the Vite dev server proxies `/api` and `/agent` to it). The MSW mock API was removed once the API was wired. Demo data comes from the `0005_seed_demo_books` migration (chart of accounts and a few weeks of entries) and `0006_seed_demo_history` (six months of recurring entries up to today: rent, salaries, a consulting invoice and its payment, a contractor bill and its payment, software each month; groceries and web shop sales each week; the company card paid off on the 28th), dated relative to the migration day. The AI panel streams replies from agent-service (`/agent`); if it is down, the panel shows "AI is unavailable" and the manual form keeps working.

### Stack (confirmed)

React + Vite + TypeScript, React Router, Tailwind CSS v4, shadcn/ui (Radix), React Hook Form + Zod, `big.js` for money math, TanStack Table, Recharts, date-fns, `fetch` + stream reader for SSE, Lucide icons, Vitest + React Testing Library. Light/dark/system theme via CSS variables in `src/styles/index.css` (Tailwind v4 config), switch in the profile menu.

### Structure

```
apps/web/src/
  app/          startup: providers, router, React Query client
  pages/        one thin file per route; composes features, no logic
  api/          one folder per backend domain, mirrors the API
    http/         fetch client, error format, SSE reader
    accounts/  entries/  reports/  recurring/  alerts/  agent/
                  requests/ (HTTP only), <domain>Queries.ts (queryOptions: keys + fetchers), hooks/ (mutations), types, index.ts
  features/     UI per feature: components/, hooks/, store/ (Zustand), types.ts, constants.ts, index.ts
    dashboard/  entries/  transactions/  reports/  accounts/  recurring/  chat/
  components/
    primitives/   Button, SidePanel, Skeleton (Radix + Tailwind, shadcn style)
    layout/       AppShell, Sidebar, TopBar, ProfileMenu
    common/       Money, StatusBadge, EmptyState, ErrorState, Skeleton
  hooks/        generic reusable hooks (useDebounce, useUrlFilters)
  lib/          money/ (big.js helpers), dates/ (date-fns helpers)
  styles/       Tailwind entry, design tokens
```

### Layer rules

| Layer            | Does                                                      | Must not                                    |
| ---------------- | --------------------------------------------------------- | ------------------------------------------- |
| `pages/`         | Compose features for a route                              | Contain logic or call the API               |
| `features/*`     | Components, UI state, feature hooks                       | Call `fetch`; use hooks from `api/` instead |
| `api/<domain>`   | HTTP calls, query options, mutation hooks, response types | Render UI                                   |
| `lib/`, `hooks/` | Generic helpers                                           | Import from features or `api/`              |

Other features are imported only through their `index.ts`.

### Where hooks live

- Built-in hooks (`useState`, `useEffect`, `useMemo`) are used inside components and custom hooks; no folder.
- Reads use `useQuery(accountQueries.list())` with options from `api/<domain>/<domain>Queries.ts`; mutation hooks (`usePostEntryMutation`) → `api/<domain>/hooks/`.
- Feature UI logic (`useEntryBalance`, `useChatStream`) → `features/<feature>/hooks/`.
- Generic hooks (`useDebounce`, `useUrlFilters`) → `src/hooks/`.
- `useEffect` only to sync with something outside React (stream connection, timers, focus, document title). Not for fetching, not for derived values (calculate during render), not for reacting to user actions (use the event handler).

## 7. Timeline

| Step      | Work                                                                                                                                                  | Done when                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| UI design | Finish canvas, get approval                                                                                                                           | User confirms                                        |
| Day 1     | Workspaces (web, accounting-api, accounting-mcp, agent-service, shared), Compose + Caddy, migrations, triggers, seed chart of accounts, health checks | `docker compose up` boots clean                      |
| Day 2     | Accounts CRUD, entries draft/post/reverse, multi-currency, recurring, reports, tests                                                                  | Tests prove trial balance nets to zero               |
| Day 3     | Frontend from the design                                                                                                                              | Every screen works on the real API                   |
| Day 4     | accounting-mcp tools, Mastra entry + chat agent, suggestions learning, anomaly rules                                                                  | README prompts work in the app and in Claude Desktop |
| Day 5     | Tests, error handling, states, demo seed data, README                                                                                                 | Fresh clone → one command → working demo             |

Rule: correctness first, AI second, polish last.

## 8. Tests that matter

- Unbalanced entry rejected; line with both debit and credit rejected.
- Posted entry can't be edited, only reversed.
- After any set of entries: trial balance difference 0.00 and assets = liabilities + equity.
- Balances correct per account type (rent payment → Checking −2,000, Rent +2,000).
- Agent tests with mocked MCP tools.
- **Evals** (`apps/agent-service/evals/`, `npm run eval [-- <suite>]`): real Claude on the demo data, a score rather than a gate. Cases per area and domain (Add with AI expenses, sales, bills…; Ask AI spending, balances…; suggestions; anomaly detection), checked by behaviour (what was drafted and what its accounts mean, tools used, no figures warning) plus an LLM judge for "does it answer the question". Passes at 90%. Run by hand or weekly by `.github/workflows/evals.yml`, never on pull requests; integration tests stay the gate for the main flows.

## 9. Working agreements

- The user decides how the code should work; don't run ahead.
- When the user says "confirm", stop and show the current state for approval.
- Deck still needs the UI design step added before Day 1 (after UI approval).

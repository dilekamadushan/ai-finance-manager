# Project plan and decisions

Everything agreed so far, so we don't re-discuss it. Source brief: `README.md`.

- Plan deck: https://claude.ai/artifact/Lq5YwxkAKomCtvjoxiVFd2
- UI design canvas: https://claude.ai/artifact/K2kFUUPjDF52moNLcp7BSV

## 1. What we're building

A double-entry accounting app with an AI copilot. Four parts:

1. **Ledger engine**: chart of accounts, balanced journal entries, reversals, multi-currency, recurring templates.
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
   ├─ /agent/* → agent-service ──MCP──► ledger-mcp ──► accounting-api
   └─ /mcp     → ledger-mcp
                 agent-service ──► Claude API
                 agent-service ──► Postgres (agent schema)
```

| Service | Job | Rules |
|---|---|---|
| **gateway** | Single entry point; routing only (Caddy config, no custom code) | Only published port. Must not buffer streams (SSE chat, MCP). Place for auth/rate limits later |
| **web** | React UI | Talks only to the gateway |
| **accounting-api** | Owns every accounting rule; the only service that touches the `ledger` schema | Works fully without AI. Also runs the anomaly rules and recurring generation |
| **ledger-mcp** | MCP tool server over accounting-api (Streamable HTTP) | Read-only and draft-only tools; **no tool can post**. Calls accounting-api over HTTP, never the DB. Same server is used by our agent, Claude Desktop/Code, ChatGPT |
| **agent-service** | LangGraph agent + Claude; serves HTTP to the web app | MCP client of ledger-mcp. No ledger DB access. Only service with the Claude API key |
| **postgres** | One instance, two schemas: `ledger` and `agent` | Each schema owned by one service |

- Internal calls go directly over the Docker network, not through the gateway.
- Shared types and Zod schemas in `packages/shared`.
- One `docker compose up` starts everything, runs migrations, seeds the default chart of accounts.

### Why the MCP server exposes tools (not our agent)
- One model reasons per request (no model-calling-model), clients see raw tool results, easy to test.
- Our domain value (learned account suggestions) is a tool (`suggest_accounts`), so every client gets it.

### MCP tools
- Read only: `list_accounts`, `get_trial_balance`, `get_income_statement`, `get_balance_sheet`, `search_transactions`, `get_account_history`
- Draft only: `suggest_accounts`, `create_draft_entry`
- Exposing `/mcp` publicly would need OAuth or an API key first (not needed for the assignment).

### Agent service
- **Framework:** LangGraph (`@langchain/langgraph`), `@langchain/anthropic` (model from env, default `claude-opus-5`), `@langchain/mcp-adapters` to load ledger-mcp tools.
- **History:** `PostgresSaver` checkpointer (append-only checkpoints, thread id = conversation id) **plus** a small `agent.conversations` table (title, kind `chat|entry`, draft links) for the sidebar and audit.
- **Entry graph:** parse request → suggest accounts → create draft entry → `interrupt()` for user confirmation → post via accounting-api. Ambiguous input → ask a clarifying question and wait.
- **Chat graph:** tool loop over read-only MCP tools; replies stream over SSE; every answer shows which report/query it used.
- Drafts store `source_conversation_id` (audit trail).
- If Claude or MCP fails: clear error, manual form keeps working.

Endpoints:

| Endpoint | Purpose |
|---|---|
| `POST /agent/conversations` | Start a chat or entry thread |
| `GET /agent/conversations` | List past conversations |
| `GET /agent/conversations/:id` | Reload a conversation |
| `POST /agent/conversations/:id/messages` | Send a message, stream reply |
| `POST /agent/conversations/:id/confirm` | Resume the interrupt (confirm draft) |
| `GET /agent/health` | Health check |

### Stack
TypeScript everywhere · Fastify · Zod · PostgreSQL · LangGraph + Claude · MCP TS SDK · React + Vite · Vitest · Caddy · Docker Compose.

## 3. Data model (`ledger` schema)

| Table | Holds |
|---|---|
| `accounts` | code (unique), name, type, parent, currency, archived |
| `journal_entries` | date, description, status (draft/posted), reverses_id, source_conversation_id |
| `journal_lines` | entry, account, debit or credit, currency, exchange rate |
| `recurring_templates` | lines, frequency (weekly/monthly/yearly), next run date |
| `category_feedback` | description → accounts the user picked (learning) |
| `anomalies` | entry, rule, score, dismissed |

`agent` schema: `conversations` + LangGraph checkpoint tables.

Rules enforced in Postgres:
- Money as `NUMERIC(19,4)`, never floats.
- CHECK: a line is debit XOR credit, positive.
- Deferred trigger: total debits = total credits per entry.
- Posted entries can't be updated or deleted; fix with a reversing entry.
- No balance column on accounts: balances are always computed from lines.

## 4. Double-entry rules (as agreed)

- Every transaction = **one journal entry** with **2+ lines**. Each line = one account + one side (debit or credit). Total debits = total credits.
- "Account" means a category (Rent is an account), not a bank account.
- Debit/credit = left/right, not plus/minus. Effect depends on account type:

| Account type | Debit | Credit | Balance = |
|---|---|---|---|
| Asset, Expense | increases | decreases | debits − credits |
| Liability, Equity, Revenue | decreases | increases | credits − debits |

- Bank statements use the opposite wording (bank's own books); in our books the bank is an asset.
- Ordering: chart of accounts and reports list Assets (1xxx), Liabilities (2xxx), Equity (3xxx), Revenue (4xxx), Expenses (6xxx). Inside an entry, debit lines come first.

Worked example, "pay rent 2000" (paid from Checking):

| Account | Debit | Credit |
|---|---|---|
| 6000 Rent (expense) | 2,000 | |
| 1010 Checking (asset) | | 2,000 |

- DB: 1 row in `journal_entries`, 2 rows in `journal_lines`, nothing in `accounts`.
- Transactions list: **1 row**. Two account balances change: Checking −2,000, Rent +2,000.
- Dashboard cash, expenses and net income update; trial balance totals unchanged (both still equal).

## 5. UI design

Look: navy sidebar, warm off-white background, orange only for AI and alerts, Space Grotesk headings, Inter text, tabular digits, 44px touch targets, works at phone width. Profile + notifications at the **top right** of every screen (shared component).

Screens on the canvas:

| Screen | Contents |
|---|---|
| Dashboard | "Add with AI" box, key figures, 6-month cash chart, alerts, recent activity |
| New entry (AI) | Conversation with clarifying question; editable draft with Balanced check, "Why these accounts", Confirm & post; out-of-balance state; "correction learned" state; AI/manual switch |
| New entry (manual) | Foreign currency with exchange rate field, EUR and USD columns; empty-form behaviour |
| Transactions | Search, filters, status, pagination, detail panel with anomaly note and Reverse entry |
| Reports | Balance sheet, Income statement (date range + comparison), Trial balance, Account ledger (running balance); tabs link between them |
| Ask AI | Past conversations, answers showing the tool used, links to entries |
| Accounts | Grouped tree, Edit/Archive per row, add-account form |
| Recurring | Drafts ready to post, templates list, new-template form with next runs |

Display rules: user never needs to think in debits/credits. Lists show one amount plus "Dr X · Cr Y"; entry form shows Debit/Credit columns and Balanced/Out of balance; reports show plain positive amounts.

### UI still to do (waiting for confirmation)
1. Error, loading and empty states screen (incl. AI unavailable fallback).
2. Entries with 3+ lines in lists ("Split · 3 accounts").
3. Ledger labels by account type (not "money in" for every account).
4. Unusual balances shown negative and flagged (e.g. overdrawn bank).
5. Up/down effect hints per line in the entry form ("Rent ↑ 2,000 · Bank ↓ 2,000").
6. Reversal details (swapped sides, link to original).
7. "Pay rent 2000" flow incl. possible double-rent alert.

## 6. Timeline

| Step | Work | Done when |
|---|---|---|
| UI design | Finish canvas, get approval | User confirms |
| Day 1 | Workspaces (web, accounting-api, ledger-mcp, agent-service, shared), Compose + Caddy, migrations, triggers, seed chart of accounts, health checks | `docker compose up` boots clean |
| Day 2 | Accounts CRUD, entries draft/post/reverse, multi-currency, recurring, reports, tests | Tests prove trial balance nets to zero |
| Day 3 | Frontend from the design | Every screen works on the real API |
| Day 4 | ledger-mcp tools, LangGraph entry + chat graphs, suggestions learning, anomaly rules | README prompts work in the app and in Claude Desktop |
| Day 5 | Tests, error handling, states, demo seed data, README | Fresh clone → one command → working demo |

Rule: correctness first, AI second, polish last.

## 7. Tests that matter
- Unbalanced entry rejected; line with both debit and credit rejected.
- Posted entry can't be edited, only reversed.
- After any set of entries: trial balance difference 0.00 and assets = liabilities + equity.
- Balances correct per account type (rent payment → Checking −2,000, Rent +2,000).
- Agent tests with mocked MCP tools.

## 8. Working agreements
- The user decides how the code should work; don't run ahead.
- When the user says "confirm", stop and show the current state for approval.
- Deck still needs the UI design step added before Day 1 (after UI approval).

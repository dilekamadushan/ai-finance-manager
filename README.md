# Tally

A double-entry accounting platform with an AI copilot, built for the Spiich engineering assignment ([the brief](instruction.md)).

## Run it

You need Docker and two secrets in a `.env` file at the repo root (git-ignored; start from [`.env.example`](.env.example)):

```
ANTHROPIC_API_KEY=sk-ant-…
ACCOUNTING_API_KEY=…            # any 32+ characters, e.g. openssl rand -hex 32
```

Then start everything with one command:

```
docker compose up --build
```

Open **http://localhost:8080**. Each service runs its migrations on start, including the demo company: a chart of
accounts, a year of history, recurring transactions, entries in EUR and USD, and a few planted mistakes for the anomaly
check to find.

| Command                     | What it runs                                                                            |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `npm install`               | installs every workspace (Node version in `.nvmrc`)                                     |
| `npm run typecheck`, `lint` | TypeScript and ESLint across the repo                                                   |
| `npm test`                  | unit and integration tests; needs Postgres (`docker compose up -d postgres`) and Claude |
| `npm run test:e2e`          | Playwright against a throwaway copy of the whole stack on port 8090                     |
| `npm run eval`              | 54 scored agent evals with real Claude; `npm run eval -- askAi` runs one area           |

## System overview

```mermaid
flowchart LR
  browser["Browser<br/>React app"]
  claude["Claude<br/>Anthropic API"]

  subgraph private["Private network: the Docker network today, a private cloud VPC in production"]
    gateway["Gateway (Caddy)<br/>:8080, the only public port"]
    web["web<br/>/ static React build"]
    agent["agent-service<br/>/agent AI agents, SSE"]
    mcp["accounting-mcp<br/>/mcp read + draft tools"]
    api["accounting-api<br/>/api every accounting rule"]
    db[("PostgreSQL<br/>accounting DB: ledger schema<br/>agent DB: memory, alerts, feedback")]
  end

  browser --> gateway
  gateway --> web & agent & mcp & api
  agent --> mcp --> api
  agent -->|anomaly checks, user list| api
  agent --> claude
  api --> db
  agent --> db
```

- **One public entry.** The browser only talks to the gateway. The services and Postgres sit on a private network: the
  Docker network locally, private subnets in a cloud deployment, with only the gateway or a load balancer public.
- **Services call each other directly** inside that network. Every service-to-service call carries the
  `ACCOUNTING_API_KEY` and the user it acts for; a browser's token never travels between services. Internal routes such
  as `GET /internal/users` are never routed by the gateway.
- **Ownership.** Only accounting-api touches the `ledger` schema. agent-service owns the `agent` database, and its own
  login can't open the accounting databases. Only agent-service holds the Claude key.
- **One correlation id** follows a request from the gateway through every service, into each log line and every error
  the user sees.

### How data flows

**Adding an entry with AI.** You type "Paid 12,000 SEK office rent". The web sends it to agent-service, which streams
the reply back over SSE. Claude works in a loop, within step, token and time limits, calling accounting-mcp's tools.
Those call accounting-api to look up accounts and earlier entries, or ask you a question first. The result is a
balanced **draft**, never a posted entry. A verifier checks the answer's claims against the tool results and shows a ⚠
under anything the records don't back. The draft fills the form; you post it. If you changed its accounts, the
correction is saved to your profile, so the next draft follows it. You can rate every reply 👍 or 👎.

**After a post.** accounting-api inserts the entry as a draft, adds its lines and marks it posted, all in one database
transaction; a deferred trigger checks debits equal credits at commit. A `NOTIFY` in the same transaction reaches the
dashboard over SSE once it commits. The web then asks agent-service for an anomaly check, not awaited. It runs once you
have stopped posting for a moment, so a batch gets one check: an agent proposes findings, code checks the entries
exist, a judge confirms each one and the verifier backs its reason. New alerts appear live. A nightly job checks every
user again as a safety net.

**Ask AI** uses the same agent with read-only tools and the reports. Every figure comes from a tool, and every sum,
difference or percentage from an exact `calculate` tool, so the verifier can back it.

## Folder structure

```
apps/
  web/               React app: api/ (requests, queries, mutations), features/, components/
  accounting-api/    Express 5 REST API; owns the ledger schema and every accounting rule
  accounting-mcp/    MCP server over accounting-api: read tools and create_draft_entry
  agent-service/     Mastra agents (entries, chat, suggestions, anomalies); owns the agent database
    evals/           54 scored eval cases by area and domain
packages/
  shared/            API types and Zod schemas, browser-safe
  middleware/        Express middleware: auth, errors, idempotency, requests, SSE
  accounting-client/ typed client for accounting-api
  db/  errors/  logger/
infra/               gateway Caddyfile, Postgres init scripts
docs/PLAN.md         every agreed decision
```

Inside each backend service the code is organised by layer, one file per feature in each:

```
routes/        HTTP only: parse with Zod, call a service, respond
services/      the operations; own the database transaction
validators/    pure business rules
mappers/       rows ⇄ API shapes
repositories/  SQL only
db/  config/  errors/
```

Calls only go down the layers. Tests mirror `src/`.

## Data model

| `ledger` table           | Holds                                                                 |
| ------------------------ | --------------------------------------------------------------------- |
| `accounts`               | code, name, type, parent, currency, archived                          |
| `journal_entries`        | date, description, status (draft or posted), currency, rate, reversal |
| `journal_lines`          | entry, account, debit or credit, `NUMERIC(19,4)` amount               |
| `recurring_transactions` | schedule, next run date, and its lines                                |
| `exchange_rates`         | currency pair, effective date, rate                                   |
| `idempotency_keys`       | saved responses, so a retried request is replayed, not repeated       |

Enforced by Postgres, not only the API:

- a deferred trigger checks that debits equal credits when a posted entry commits;
- a trigger makes posted entries and their lines read-only, so corrections are reversing entries;
- checks keep each line to one positive debit or credit, and allow one reversal per entry;
- balances are always computed from lines, never stored.

## Design decisions

| Decision                                          | Why                                                                                    |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| The AI only drafts; a person posts                | The books stay correct even when the model is wrong                                    |
| The agent reaches data through MCP tools, not SQL | It works through the API's rules; any MCP client gets the same tools                   |
| Separate agent database and login                 | agent-service can't read or change the ledger, even by mistake                         |
| Every write in one database transaction           | An entry and its lines commit together or not at all; checks on locked rows can't race |
| One currency and one rate per entry               | Exact SEK reports; an account in another currency also shows its own balance           |
| Idempotency keys on every write                   | A retried click never posts twice                                                      |
| Service calls with an API key and the user        | No browser token travels between services                                              |
| Mastra with Claude, replies streamed over SSE     | Memory, tools and limits built in; answers appear as they're written                   |
| Postgres `NOTIFY` for live updates                | One database already holds the truth; no extra queue to run                            |

[`docs/PLAN.md`](docs/PLAN.md) keeps the full list.

## Against the evaluation criteria

**Data model**

- Postgres checks that debits equal credits when the transaction commits.
- Posted entries can't be changed; mistakes are fixed with a reversing entry.
- Money is `NUMERIC`, never floating point. Balances are computed from lines, never stored.

**Correctness**

- Every write is one database transaction, with the rows it checks locked, so two requests can't race.
- Retries are safe: an `Idempotency-Key` makes sure one click posts once.
- Trial balance and assets = liabilities + equity are tested, and shown on every report.

**AI integration**

- Add entries from a sentence, ask questions about your data, get account suggestions, get anomaly alerts.
- The AI only drafts; you post. Every figure comes from a tool, and a verifier flags anything the data doesn't back.
- Measured by 54 evals and by 👍/👎 on every answer. It learns from your corrections.

**Code organisation**

- The same layers in every service: routes, services, validators, mappers, repositories.
- Shared types and Zod schemas between the web and the services. One concern per file.
- Decisions are written down in `docs/PLAN.md`.

**Error handling**

- Clear errors (RFC 7807) with a reference id, shown on the field they belong to.
- Rate and time limits. If the AI fails, you get a clear message and the manual form still works.

**Observability**

- Every request gets one correlation id at the gateway, passed through every service it touches.
- Every log line carries that id, the service and the user, so one id finds the whole story in the logs.
- The user sees the same id in error messages. Keys and emails are never logged.

**Testing**

- 373 unit, 133 integration (real Postgres, real Claude), 23 browser e2e, 54 evals.
- CI runs typecheck, lint, tests and e2e on every pull request.

**UI/UX**

- One layout: sidebar, page header, side panels for details. Light and dark themes.
- The AI fills the same form you fill by hand, so you check every line before posting. Post stays disabled until it
  balances.
- Reports keep their dates in the URL, have quick ranges, and link each account to its ledger.
- Live updates without refreshing; loading skeletons; one icon marks everything the AI does.

**API design**

- REST: `/api/accounts`, `/api/entries`, `/api/reports/*`, `/api/recurring-transactions`, `/api/exchange-rates`.
- `/agent` streams AI replies over SSE; `/mcp` serves the tools to any MCP client.
- The same Zod schemas validate requests in the web and the API.

**Technical requirements**

- TypeScript end to end, PostgreSQL with migrations, one Docker Compose command.

## Features

**Ledger.** A chart of accounts as a tree, by type, with codes, sub-accounts, archive and restore; a default chart ships
with the demo company. Journal entries are saved as drafts or posted; posted entries never change, and a correction is a
reversing entry. The transactions list has search, status and date filters, and pagination.

**Multi-currency.** Each entry has one currency. The rate to the base currency, SEK, comes from the stored rates on the
entry's date, never from the user or the AI, and is saved with the entry. Reports convert
every line at its entry's rate, and an account in another currency (the EUR account) also shows its balance in its own
currency under the SEK figure.

**Recurring transactions.** Weekly, monthly or yearly templates create drafts on schedule, at the exchange rate of the run
date, for you to review and post; they never post. Missed runs are caught up, and a recurring transaction can be paused.

**Reports.** Trial balance, income statement, balance sheet and account ledger with a running balance, for any dates;
every report shows whether it balances. The dashboard shows key figures, trends and recent activity, and updates live.

**Add with AI.** Describe a transaction in a sentence, for example "Paid $2,400 rent for March" or "Received $15,000 from
Acme Corp for invoice #1042". The AI picks accounts from your chart and your history, asks when something is unclear,
and saves a balanced draft that fills the form for you to post.

**Account suggestions.** In the manual form, typing a description suggests the debit and credit accounts, from your
earlier entries and your past corrections.

**Ask AI.** Ask about your finances: "What were my top 5 expenses last month?", "How does this quarter's revenue compare
to last quarter?", "Show me all transactions with Acme Corp", "What's my current cash position?". Answers come from the
reports and searches, show what they found, and are checked against the records.

**Alerts.** Duplicate entries, amounts far from an account's usual, and breaks in a pattern (rent suddenly doubling) are
flagged after you post and again each night; Check now runs a check at once. Each alert says why, and can be dismissed
with a note.

## Assumptions

- One base currency, SEK, and one demo company. There's no login: requests without a token act as the demo user.
- Foreign balances are valued at the rates stored on their entries; there is no revaluation at today's rate.

## Future work

- **Login:** auth wasn't required, so tokens are decoded but not verified; add a real login and verify them in the auth
  middleware.
- **CSV import** of bank transactions, drafted by the AI and confirmed by the user like any other draft.
- **Exchange rates:** fetch daily rates from a provider (e.g. the Riksbank) instead of the seeded ones, a screen to view
  and add rates, and a way to record the bank's actual rate when it differs.
- **Revaluation** of foreign balances at today's rate, posted as an unrealised gain or loss.
- **Learning from feedback:** turn 👎 answers into eval cases for review, and learn from corrections of the form's
  account suggestions.

# CLAUDE.md

Guide for developers (and Claude Code) working in this repo.

## What this is

**Tally**, a double-entry accounting platform with an AI copilot, built for the Spiich engineering assignment (brief: `instruction.md`).
All agreed decisions are in `docs/PLAN.md`. Read it before changing architecture, the data model or the UI.

- Plan deck: https://claude.ai/artifact/Lq5YwxkAKomCtvjoxiVFd2
- UI design: https://claude.ai/artifact/K2kFUUPjDF52moNLcp7BSV

## Repo layout (npm workspaces)

```
apps/
  web/            React UI (talks only to the gateway)
  accounting-api/ REST API; owns every accounting rule and the `ledger` schema
  accounting-mcp/     MCP tool server over accounting-api (read + draft tools only)
  agent-service/  Mastra + Claude agent; owns the `agent` database
packages/
  shared/         Shared types and Zod schemas
docs/
  PLAN.md         Agreed plan and decisions
```

A Caddy gateway (`:8080`) routes `/` → web, `/api` → accounting-api, `/agent` → agent-service, `/mcp` → accounting-mcp.
Internal service calls go directly over the Docker network.

## Commands

```
npm install            # install all workspaces
npm run docker:up      # whole system in Docker: gateway, web, accounting-api, Postgres; open http://localhost:8080
npm run docker:down    # stop it
npm run docker:logs    # follow container logs
npm run dev            # web app with hot reload on :5173; /api and /agent go to the gateway (run docker:up first)
npm run db:migrate     # drizzle-kit migrate: apply pending migrations to localhost:5433/accounting
npm run build          # build every workspace that has a build script
npm run test           # test every workspace that has tests
npm run test:e2e       # browser e2e (Playwright) on a throwaway stack (port 8090, fresh databases, removed after)
npm run test:all       # everything, in CI order: unit + integration, then e2e
npm run typecheck      # tsc --noEmit in every workspace
npm run lint           # ESLint; lint:fix to auto-fix
npm run format         # Prettier write; format:check to verify
```

Run one workspace: `npm run <script> -w @spiich/<name>` (e.g. `-w @spiich/accounting-api`).
Add a dependency to one workspace: `npm install <pkg> -w @spiich/<name>`.
Docker: `apps/web/Dockerfile` builds the app and serves it with Caddy (port 80 in the container). Build context is the
repo root because npm workspaces need the root lockfile.

## Frontend (`apps/web`)

Server state in React Query; global UI state in Zustand (only what several screens share); filters in the URL.

```
src/
  app/          providers, router, React Query client (retry policy)
  pages/        thin route files, no logic
  api/<domain>/ mirrors the backend: requests/ (fetch only), <domain>Queries.ts (queryOptions), hooks/ (mutations)
  features/<f>/ components/ (grouped by screen section, e.g. form/, ai/), hooks/, store/, utils/ (the feature's
                plain helpers), types.ts, constants.ts, index.ts
  components/   primitives/ (Button, SidePanel, Skeleton: Radix + Tailwind), layout/, common/, charts/
  hooks/        generic hooks
  store/        the few global Zustand stores (theme); feature stores stay in features/<f>/store/
  lib/          money/, dates/
```

- Components never call `fetch`. Reads: `useQuery(entryQueries.list(params))`, with key and fetcher defined together in
  `api/<domain>/<domain>Queries.ts` (TanStack `queryOptions`). Writes: mutation hooks in `api/<domain>/hooks/`, named
  `use<Action>Mutation` (`usePostEntryMutation`, `useStreamAgentReplyMutation`).
- A mutation lists the queries it makes stale in `meta: { invalidates: entryQueries.all() }`; `app/queryClient.ts`
  invalidates them for every mutation, so hooks never call `useQueryClient` for that.
- Import another feature only through its `index.ts`.
- Mutation hooks live in `api/<domain>/hooks/`, feature logic hooks in `features/<f>/hooks/`, generic hooks in `src/hooks/`.
- **Reports:** `features/reports`: an overview of tiles with each report's key figure (`/reports`), then one page per
  report (`/reports/trial-balance`, `/income-statement`, `/balance-sheet`, `/ledger/:accountId`) with breadcrumbs, dates
  in the URL, quick ranges and a side panel ("Ask about this report" opens Ask AI with the question filled in). An
  account opens its ledger keeping the report in the breadcrumb (`?via=`). The report tables are pure and reused by the
  chat's report card. Components are grouped per report (`overview/`, `trialBalance/`, `incomeStatement/`,
  `balanceSheet/`, `ledger/`) plus shared `layout/` and `table/`. Left-out dates fall back to the API's defaults (today;
  the 1st of this month for a period) and the date fields show the dates the report used. A period can't end before it starts: the To field's calendar starts at From, picking a From after To moves To along, and the API refuses a backwards period (400 when both dates are given, 422 when a left-out date's default makes it backwards).
- **AI chat:** `features/agent-chat` holds the chat both AI screens use (`ChatThread`, `useAgentChat`, streamed event
  handling, the found-entries card) and the Ask AI page. Add with AI keeps its messages in the entries store and adds
  the draft-to-form step; Ask AI keeps the open chat in the URL (`/chat?conversationId=<id>`) and loads its history. AI answers
  render as Markdown (`components/common/MarkdownText`, no raw HTML).
- **Account suggestions:** the manual form (`useAccountSuggestions`) sends the description, once typing stops, to a
  `suggestion` conversation (`conversationQueries.accountSuggestions`, cached per description, never retried) and shows
  `AccountSuggestionHint` with Apply (`buildSuggestedLines`). A failure only hides the hint.
- **Learning from corrections:** posting an AI draft with other accounts (`buildAccountCorrection`: accounts or sides
  changed, not amounts) sends the correction after the post succeeded (`useRecordAccountCorrectionMutation`), unawaited.
- Everything the AI does or offers carries `components/common/AiIcon` (pulses while the AI works).
- `useEffect` only to sync with something outside React. Never for fetching, derived values or user actions.
- Money in the browser: amounts arrive as strings; never do arithmetic on JS numbers.
- **Errors:** every request goes through `api/http/requestJson`, so every failure is an `ApiError` (status 0 when the
  server can't be reached). Show `getErrorMessage(error)` (it includes the correlation id); put API field errors on the
  matching form fields. Queries retry once on network or 5xx errors, never on 4xx; mutations never retry on their own.
- Writes send an `Idempotency-Key` created once per user action (`crypto.randomUUID()` at the click).
- No mock API: the app always talks to the real services. Unit tests stub `fetch` where they need to.

## accounting-api (`apps/accounting-api`)

Express 5, organised by layer (see Code structure). `app/createIdempotencyStore.ts` backs the shared idempotency middleware with `ledger.idempotency_keys`, `errors/` maps
ledger constraints to 409/422 (`handleDbError`, called by `runDatabaseQuery` and, through `handleTransactionError`, by `runInTransaction`). Entries: `POST /api/entries` creates and posts (the usual case), `POST /api/entries/drafts` saves a draft,
`POST /api/entries/:id/post` posts a draft, `POST /api/entries/:id/reverse` reverses a posted entry, `GET /api/entries`,
`GET /api/entries/:id`. Reports (posted entries only, in the base currency, computed from lines in Postgres `NUMERIC`):
`GET /api/reports/trial-balance?asOf=`, `GET /api/reports/income-statement?from=&to=`, `GET /api/reports/balance-sheet?asOf=`
(profit not yet closed shows as current earnings in equity, so assets = liabilities + equity) and
`GET /api/accounts/:id/ledger?from=&to=&page=` (running balance from a window function, right on every page). Writes require `Idempotency-Key` (428 without). Known constraint and trigger names map to 409/422 in
`errors/constants.ts`, applied in the service layer. The database itself is created by Postgres (`POSTGRES_DB`, plus
`infra/postgres/init/` for `accounting_test`). Everything inside it, including reference data and the demo user, is a
Drizzle migration. The API container runs `drizzle-kit migrate` and then starts the server.

- **Correlation id:** the gateway sets `X-Correlation-Id`; `@spiich/middleware` keeps it per request, puts it on every log
  line and error, and `addCorrelationIdHeader()` forwards it on outgoing calls. Never drop it.
- **Idempotency:** clients send `Idempotency-Key` on writes (generated once per user action, reused on retries). The
  first response is saved and replayed; same key + different body → 422; still running → 409.
- **Current user:** `createAuthMiddleware` (`@spiich/middleware`) reads `Authorization: Bearer <token>`, or uses
  `DEMO_AUTH_TOKEN` (shared) when there is none, decodes `sub` as the user id, sets `req.userId` and adds `userId` to
  every log line. The signature is not checked yet; add verification in that middleware when a real login exists. Use
  `request.userId` in routes.
- **Rate limits:** per IP, all requests and a stricter write limit; 429 with `Retry-After`.
- Server-side shared code:
  - `packages/logger`: logger, correlation-id store, `addCorrelationIdHeader` for outgoing calls
  - `packages/errors`: `DomainError` and helpers (`createValidationError`, `createNotFoundError`, …),
    `buildProblemDetails`; not tied to Express
  - `packages/middleware`: Express middleware (correlation id, auth, rate limits, request logging, time limit,
    idempotency with an injected `IdempotencyStore`, error handler, not-found) and the route helper
    `parseRequest` (validates body, query or params with Zod; a failure is a 400)
  - `packages/db`: pool, health pool, health check, Postgres errors
  - `packages/shared` stays browser-safe: API contract, `HTTP_STATUS`, `DEMO_AUTH_TOKEN`
- Set `TEST_LOG_LEVEL=error` to see server logs while tests run.
- API tests need Postgres (`npm run docker:up` or `docker compose up -d postgres`); they create `accounting_test`.

## accounting-mcp (`apps/accounting-mcp`)

MCP server (Streamable HTTP, stateless, official TypeScript SDK on Express) at `POST /mcp`, behind the gateway. Used by
agent-service and by any MCP client (Claude Desktop/Code, ChatGPT). Same layout as accounting-api:

```
src/
  routes/   createMcpRouter.ts (one McpServer + transport per request), createHealthRouter.ts
  mcp/      createMcpServer.ts: registers the tools
  tools/    accounts/, transactions/, reports/: one register<Name>Tool.ts per tool (schema, description, handler)
            and the group's list (REPORT_TOOLS…); runTool and buildToolResult shared by all
  clients/  createAccountingApiClient.ts: typed HTTP calls to accounting-api (the only way to the ledger)
  config/  app/
```

- **Tools:** `list_accounts`, `search_transactions`, `get_transaction`, `get_trial_balance`, `get_income_statement`,
  `get_balance_sheet`, `get_account_ledger` (read only), `create_draft_entry` (draft only).
  No tool posts, reverses or changes accounts; posting always takes a user's click in Tally.
- Input schemas reuse `@spiich/shared` (e.g. `createEntryRequestSchema`), so the tool and the API validate the same way.
- Every call forwards the caller's `Authorization` and `X-Correlation-Id`; `create_draft_entry` sends an
  `Idempotency-Key`. One correlation id traces a tool call through accounting-mcp and accounting-api.
- Results: a one-line summary plus the data as JSON (`structuredContent` too). An API refusal becomes a tool error with
  the API's message and field errors so the model can fix its input; unexpected errors are logged once and stay generic.
- Health (`/health`) is only OK while accounting-api answers.
- Try it: `claude mcp add --transport http tally http://localhost:8080/mcp` (Claude Code), or the MCP Inspector.

## agent-service (`apps/agent-service`)

Mastra agents behind the gateway at `/agent`, organised by layer like accounting-api (one file per feature in each
layer), plus `agents/` for the agents themselves:

```
src/
  routes/         createConversationsRouter.ts (list, start, GET :id/messages history, POST :id/messages streams the
                  reply, POST :id/corrections saves the accounts a user posted an AI draft with), createAnomaliesRouter.ts (list, dismiss, POST detection-runs = "Check now", GET detection-runs/current),
                  health
  services/       conversationsService, correctionsService (counterparty → the user's accounts, in their profile),
                  anomaliesService (list, dismiss, record a run's alerts, resolve reversed),
                  anomalyDetectionRunsService (start a run, fail it, status, "already checked today")
  repositories/   anomaliesRepository, anomalyDetectionRunsRepository: SQL only, on agent-service's own tables
  mappers/        mapMastraChunkToStreamEvents (Mastra stream → our AgentStreamEvents), mapChatMessages (stored
                  history → ChatMessage), mapConversation, anomalyMapper, readDraftEntry, readTransactionsResult
  db/             schema/ (anomalies, anomaly_detection_runs), migrations/, dbClient (pool + Drizzle client)
  schedules/      startSchedules (every timer job the config turns on), scheduleDailyAnomalyDetection
  agents/
    shared/       what every agent uses: tools/ (createMcpToolLoader: accounting-mcp, forwards token + correlation
                  id; selectTools: the allowlist by name; calculateTool: exact arithmetic with big.js),
                  llm/createStructuredCall (one model call that answers with data: no tools, memory or loop),
                  verify/findUnsupportedFigures (splits an answer into words and flags number words, 3+ digits,
                  never one with a letter like "Q4", that the evidence doesn't support), limits/, getTodayIsoDate
    accounting/   the conversation agent behind Add with AI and Ask AI
      setup/      createAccountingAgentRuntime (model, memory, all tools), createAgentMemory, workingMemorySchema
      prompts/    buildEntryInstructions (Add with AI), buildChatInstructions (Ask AI), sharedRules,
                  buildInstructions (picks one by the conversation type)
      reply/      runAgentReply (the loop and its limits), shouldStopAfterTurnEndingTool, readPlainTextQuestion (an Add
                  with AI reply that asks in plain text, not ask_user, still ends as asked)
      verify/     verifyAnswerFigures; evidence is this reply's tool results plus the conversation's recent user
                  messages and tool results (loadConversationEvidence), never the agent's own earlier answers
      tools/      askUserTool, createListAnomaliesTool (Ask AI), selectToolsForConversationType
    anomalies/    finds unusual transactions: find (the finder agent, read-only tools, handed the whole period) →
                  verify (code: entries and figures must be in the evidence) → judge (a structured call per finding)
                  → record; the user's profile is read, never written
  llm/            createChatModel: the model is chosen only here
  errors/         handleReplyError: logs a failed reply once and returns the error event (classifyReplyError)
  http/  config/  app/
```

- **Three conversation types:** `entry` (Add with AI: drafts entries), `chat` (Ask AI: answers from the records, read-only tools, no
  draft tool) and `suggestion` (the manual form's account hint: read tools plus `suggest_accounts`, never listed in history). The route puts the type on the request context; the prompt and tools follow it.
- **One reply:** `POST /agent/conversations/:id/messages` streams SSE events `text`, `tool`, `question`, `draft`, `suggestion`, `result`,
  then `done` (`answered` | `asked` | `limit`) or `error`. Checks (auth, ownership, validation) run before the stream
  opens and answer normally; after that, failures are an `error` event with a clear message and the correlation id.
- **Loop limits:** `AGENT_MAX_STEPS` model calls per reply (always set with the `ask_user` stop rule; `stopWhen` alone
  drops the step limit), `AGENT_MAX_OUTPUT_TOKENS`, `AGENT_TIMEOUT_MS`; a closed connection stops the reply.
- **Tools:** accounting-mcp's (read + draft), `ask_user` and `suggest_accounts`, which end the turn (`suggest_accounts` keeps only
  accounts a tool returned in that reply, `verifySuggestedAccounts`), and `calculate`, which does every sum,
  difference, % change, average or split (the model never does arithmetic itself, so the figures check can back the
  result). A failing tool (it threw, or Mastra rejected its input) becomes a result the model explains; it is logged
  once at warn (`tool call failed`, with the tool and reason, never its input) and doesn't count as evidence. The agent never posts. Data a tool returns that the UI shows (a saved draft, the entries a search
  found) is sent as its own event, so those numbers come from the API, not from the model's text.
- **Model:** `ANTHROPIC_API_KEY` is required: the service won't start without it. Locally it comes from the repo-root
  `.env` (git-ignored), in CI from the `ANTHROPIC_API_KEY` repository secret.
- **Tests:** unit tests run the loop's machinery (limits, stop rules, failures, ownership) with a scripted model
  (`tests/helpers/createScriptedModel.ts`) and in-memory storage. Integration tests run **real Claude** with the real
  accounting-mcp and accounting-api started in-process, on the seeded `accounting_test`, and check what was drafted
  (balanced, not posted, the amount, what the accounts mean), never wording or exact codes; when Claude asks first, the
  test answers with its first option.

## Accounting rules (never break these)

- Every transaction is one journal entry with 2+ lines. Each line is one account plus a debit **or** a credit, positive.
- Total debits must equal total credits; Postgres enforces it.
- Money is `NUMERIC(19,4)` in the database. Never use floating point for money.
- Posted entries are immutable. Corrections are reversing entries.
- Account balances are computed from lines, never stored.
- Normal balances: assets and expenses = debits − credits; liabilities, equity and revenue = credits − debits.
- Foreign-currency lines store the exchange rate used.

## Service boundaries

- Only `accounting-api` touches the `ledger` schema. Only `agent-service` touches the `agent` database (its own login can't open the accounting databases).
- `accounting-mcp` never touches the database and has no tool that posts entries.
- The AI only creates drafts. A user confirms before anything is posted.
- Only `agent-service` holds the Claude API key.

## Code structure

Backend services are organised **by layer**, with **one file per feature** in each layer (`<feature>Service.ts`,
`<feature>Validator.ts`, `<feature>Mapper.ts`, `<feature>Repository.ts`). A large service splits by flow
(`entriesService.ts`, `draftsService.ts`, `reversalsService.ts`). Types for a layer live in that layer's `types.ts`. No
`utils/` folder: every helper belongs to a layer.

```
src/
  routes/        createAccountsRouter.ts, …: HTTP only (parse input with Zod, call a service, respond)
  services/      accountsService.ts, entriesService.ts, draftsService.ts, reversalsService.ts: the operations; own the
                 database transaction; know nothing about req/res
  validators/    accountValidator.ts, entryValidator.ts: business rules (found and owned, balanced, can post or
                 reverse, account active, currency allowed); pure: they check data the service read and never touch
                 the database; throw 404/409/422
  mappers/       accountMapper.ts, entryMapper.ts: pure conversion between rows and API shapes; no database
  repositories/  accountsRepository.ts, entriesRepository.ts, …: SQL only; take a DatabaseExecutor (database or
                 transaction); no rules
  db/            client, schema/, migrations/, types, runInTransaction, runDatabaseQuery
  errors/  config/  app/
```

- A route handler is plain steps: parse the input into a variable named for what it is (`parsedEntryBody`,
  `parsedLedgerQuery`, never `body` or `query`), `const userId = request.userId`, call the service into a
  named variable (`const entries = await listEntries(…)`), then respond (`response.json(entries)`). Never `await`
  inside `response.json(…)` or read `request.userId` inline in the service arguments.
- Routes call services. Services call repositories, then validators and mappers. Validators are pure (they may use
  mappers, never repositories). Never call upward.
- Reads: only repository calls go inside `runDatabaseQuery`; checks (e.g. `assertAccountFound`) and mapping run after.
  Writes: checks that must see the locked rows run inside `runInTransaction`, between the read and the write, so two
  requests can't race; a check that needs no database (e.g. `assertBalanced`) runs before the transaction opens.
- Input shape (types, required fields, formats) is a Zod schema: shared ones in `@spiich/shared`, route params next to
  the router. Business rules go in `validators/`.
- Services run writes through `runInTransaction` and reads through `runDatabaseQuery`, each naming its `operation` (the
  service function, e.g. `getTrialBalance`). `handleDbError` turns a known constraint into its 409/422 (logged by the
  request line) and logs anything else once at error, with the operation, as a `DatabaseError` (500).
  `handleTransactionError` first passes on a rule's `DomainError` thrown inside the transaction (it was rolled back).
  Repositories don't catch. The central error handler maps `DomainError` to its status, answers `DatabaseError` with a
  500 without logging again, and logs anything else once, with the correlation id. Catch locally only where the code handles the
  error and carries on (e.g. per item in a background job).
- Packages export `./src/index.ts` directly: no build step, imports use `.ts` extensions (NodeNext).
- In `agent-service`, the Claude model is named once (in its `llm/` module).

## Coding guidelines

Enforced by `eslint.config.mjs` and `.prettierrc.json` (120 columns, 2 spaces, double quotes, semicolons, trailing
commas `es5`). TypeScript is strict; each workspace's `tsconfig.json` extends `tsconfig.base.json`. React hook rules
apply to `apps/web`.

- **At most 3 parameters.** More becomes one object parameter with a named type.
- **No functions defined inside functions.** Helpers go at module scope, even when used once. Inline callbacks
  (`map`, `filter`, event handlers) are fine.
- Unused variables are errors; prefix intentionally unused arguments with `_`.

Conventions:

- **A file is named after what it exports**, and exports one concern: a component, a hook, or one feature's
  repository or service (`draftsService.ts` exports the draft operations).
- **Functions start with a verb** (`buildTrialBalance`, `isBalanced`); a noun names a value.
- **Arrow functions** (`export const doThing = (...) => ...`); classes only where state and identity matter.
- **Types live in a `types.ts`** next to the code, not inline.
- **No magic values.** Numbers, strings and regexes go in `constants.ts` with a name.
- **Plain control flow.** An `if` over `??=` or a nested ternary.
- **Blank lines separate steps** (enforced): after declarations, around `if` and other blocks, before `return`. Keep
  checks, writes and the result as visibly separate groups.
- **Comments are one line at most**, and only when the code cannot say it.

## Errors and logging

- Errors in background work (recurring generation, anomaly scans) are caught and logged per item: one failure must not
  stop the rest of a run.
- AI failures become a clear message; the manual entry form always keeps working.
- Logging (`@spiich/logger`): one logger per service, passed in as a dependency; each feature uses
  `logger.child({ feature: "accounts" })`. Log fields, not sentences: `logger.info({ accountId }, "account created")`.
  Every line carries `service` and the `correlationId` automatically. Credentials and emails are redacted.
  - **error**: something broke we must fix (unhandled exception, failed migration, lost idempotent response)
  - **warn**: unusual but handled (rate limit hit, database unreachable, a ledger trigger caught what the API missed,
    and the request line of every refused request: a 4xx with its method, URL, status, correlation id and `problem`,
    the reason from the thrown `DomainError`, e.g. "Account not found")
  - **info**: one line per business event (account created, entry posted or reversed, server started, replayed request)
  - **debug**: troubleshooting detail, off by default. Don't log 4xx validation errors again or request bodies: the request line already shows the refusal. A 5xx
    request line stays info, because the failure itself is logged once at error where it happened.
  - `LOG_FORMAT=pretty` (used by `npm run dev`) prints readable lines; Docker and production stay JSON.

## Configuration

`.env` files sit next to each app; start from the committed `.env.example`. Each feature reads its settings in a
`<feature>Config.ts`, with defaults in its `constants.ts`. Secrets (`ANTHROPIC_API_KEY`, database URLs) never go in
code or commits.

## Testing

| Tier        | Command                         | Runs                                           | Needs                                                                                                                            |
| ----------- | ------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| unit        | `npm run test:unit`             | `apps/*/tests/**/*.test.ts`                    | nothing (the agent uses a scripted model and in-memory storage)                                                                  |
| integration | `npm test` (unit + integration) | `apps/*/tests/integration/**/*.integration.ts` | Postgres (`accounting_test`, `agent_test`); real services started in the test; the agent's use real Claude (`ANTHROPIC_API_KEY`) |
| e2e         | `npm run test:e2e`              | `apps/web/e2e/*.spec.ts` (browser only)        | Docker: a throwaway stack on `:8090` (`scripts/runE2eStack.sh`)                                                                  |

- **Integration across services:** accounting-mcp and agent-service tests start the real accounting-api (and
  accounting-mcp) in-process on `accounting_test` (helpers in `apps/accounting-api/tests/helpers/` and
  `apps/accounting-mcp/tests/helpers/`). Every test database is wiped and migrated (seed included) at the start of a run.
- **Real model:** `npm test` calls Claude for the agent's integration tests (a few cents a run); `npm run test:unit` is
  free and needs nothing running.
- **UI (web):** screens are tested like a user uses them (React Testing Library), with `fetch` stubbed by
  `tests/helpers/mockFetch.ts` and providers from `tests/helpers/renderWithProviders.tsx`; no backend needed.
- **E2E (browser only):** Playwright drives the real stack. Tests create entries with unique descriptions and never depend on counts or
  on what is on page 1, because the demo data grows.
- `tests/` mirrors `src/`; integration tests go under `tests/integration/<feature>/` with their own `helpers/`.
- **Unit:** pure rules (balancing, normal balances, report totals, formatting). Mock dependencies; agent tests use a
  fake Claude client.
- **Integration:** real Postgres and real migrations; fake only the edges (Claude, MCP for agent tests). Tests that use
  the real model assert that the machinery worked (a draft was created, a row was saved), never exact wording.
- **Test database:** each run drops the `ledger` and `drizzle` schemas of `accounting_test` and migrates it again
  (seed included), so local runs start from the same state as CI. Never point `TEST_DATABASE_URL` at real data.
- **Isolation:** test files run in parallel against one database, so each file works as its own new test user
  (`createTestContext`) and never depends on another file's rows.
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

`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`. CI (`.github/workflows/test.yml`) runs the same
four on every pull request: typecheck, lint and format first, then the tests against a fresh `accounting_test`, then
the browser e2e against the whole Docker stack. Node version: `.nvmrc`.

## Working agreements

- Work on feature branches and open a PR; don't commit to `main` directly.
- The project owner decides how the code should work. Confirm before starting each step.
- When a decision changes, update `docs/PLAN.md` in the same PR.

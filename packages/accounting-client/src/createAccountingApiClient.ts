import { addCorrelationIdHeader } from "@spiich/logger";
import { ACTING_USER_ID_HEADER, ACCOUNTING_API_KEY_HEADER } from "@spiich/shared";
import type {
  Account,
  AccountLedger,
  BalanceSheet,
  IncomeStatement,
  JournalEntry,
  JournalEntryPage,
  ProblemDetails,
  RecurringTransaction,
  TrialBalance,
  UserList,
} from "@spiich/shared";
import { AccountingApiError } from "./AccountingApiError.ts";
import {
  ACCOUNTS_PATH,
  DRAFT_ENTRIES_PATH,
  ENTRIES_PATH,
  HEALTH_PATH,
  INTERNAL_USERS_PATH,
  RECURRING_PATH,
  REPORTS_PATH,
  IDEMPOTENCY_KEY_HEADER,
  INVALID_RESPONSE_STATUS,
  MILLISECONDS_PER_SECOND,
  TIMEOUT_ERROR_NAME,
  UNREACHABLE_STATUS,
} from "./constants.ts";
import type { AccountingApiClient, AccountingApiClientOptions, ApiCall, QueryValues } from "./types.ts";

const buildHeaders = ({ options, request }: ApiCall) => {
  const headers: Record<string, string> = { "content-type": "application/json" };

  const { accountingApiCredentials } = options;

  if (accountingApiCredentials) headers[ACCOUNTING_API_KEY_HEADER] = accountingApiCredentials.apiKey;

  if (accountingApiCredentials?.userId) headers[ACTING_USER_ID_HEADER] = accountingApiCredentials.userId;

  if (!accountingApiCredentials && options.authorization) headers.authorization = options.authorization;

  if (request.idempotencyKey) headers[IDEMPOTENCY_KEY_HEADER] = request.idempotencyKey;

  return addCorrelationIdHeader(headers);
};

const buildUnreachableError = (call: ApiCall, cause: unknown) => {
  const timedOut = cause instanceof Error && cause.name === TIMEOUT_ERROR_NAME;
  const message = timedOut
    ? `The accounting service didn't answer within ${call.options.timeoutMs / MILLISECONDS_PER_SECOND} seconds`
    : "The accounting service can't be reached right now";

  return new AccountingApiError({ status: UNREACHABLE_STATUS, message, cause });
};

const buildCallFields = ({ options, request }: ApiCall) => ({
  method: request.method ?? "GET",
  path: request.path,
  baseUrl: options.baseUrl,
});

// Each failure is logged once, here where it happens; callers turn the error into a tool result without logging it.
const sendRequest = async (call: ApiCall) => {
  const { options, request } = call;
  const { logger } = options;

  try {
    return await fetch(new URL(request.path, options.baseUrl), {
      method: request.method ?? "GET",
      headers: buildHeaders(call),
      body: request.body === undefined ? undefined : JSON.stringify(request.body),
      signal: AbortSignal.timeout(options.timeoutMs),
    });
  } catch (cause) {
    const error = buildUnreachableError(call, cause);

    logger.warn({ err: error, ...buildCallFields(call), timeoutMs: options.timeoutMs }, "accounting-api unreachable");

    throw error;
  }
};

const readSuccessBody = async <T>(call: ApiCall, response: Response): Promise<T> => {
  const { logger } = call.options;

  try {
    return (await response.json()) as T;
  } catch (cause) {
    const error = new AccountingApiError({
      status: INVALID_RESPONSE_STATUS,
      message: "The accounting service sent an answer that couldn't be read",
      cause,
    });

    logger.error({ err: error, ...buildCallFields(call) }, "accounting-api sent an unreadable response");

    throw error;
  }
};

const buildResponseError = async (response: Response) => {
  const problem = (await response.json().catch(() => null)) as ProblemDetails | null;
  const detail = problem?.detail === problem?.title ? null : problem?.detail;

  return new AccountingApiError({
    status: response.status,
    message: detail ?? problem?.title ?? (response.statusText || "Request failed"),
    fieldErrors: problem?.errors ?? [],
    correlationId: problem?.correlationId ?? null,
  });
};

/** Every failure becomes an AccountingApiError carrying the API's own message and field errors. */
const requestApi = async <T>(call: ApiCall): Promise<T> => {
  const { logger } = call.options;
  const response = await sendRequest(call);

  if (response.ok) return readSuccessBody<T>(call, response);

  const error = await buildResponseError(response);
  const fields = { ...buildCallFields(call), status: error.status, apiCorrelationId: error.correlationId };

  // A 5xx was already logged as an error by accounting-api; a 4xx is the caller's input being refused.
  if (error.isServiceFailure) logger.warn(fields, "accounting-api failed the request");
  else logger.info(fields, "accounting-api refused the request");

  throw error;
};

const buildQueryPath = (path: string, values: QueryValues) => {
  const searchParams = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") searchParams.set(key, String(value));
  });

  return searchParams.size > 0 ? `${path}?${searchParams.toString()}` : path;
};

/** Typed calls to accounting-api. accounting-mcp never touches the database; every rule stays in the API. */
export const createAccountingApiClient = (options: AccountingApiClientOptions): AccountingApiClient => ({
  listAccounts: () => requestApi<Account[]>({ options, request: { path: ACCOUNTS_PATH } }),
  listRecurringTransactions: () => requestApi<RecurringTransaction[]>({ options, request: { path: RECURRING_PATH } }),
  listUsers: () => requestApi<UserList>({ options, request: { path: INTERNAL_USERS_PATH } }),
  searchEntries: (search) =>
    requestApi<JournalEntryPage>({ options, request: { path: buildQueryPath(ENTRIES_PATH, search) } }),
  getEntry: (entryId) =>
    requestApi<JournalEntry>({ options, request: { path: `${ENTRIES_PATH}/${encodeURIComponent(entryId)}` } }),
  createDraftEntry: (body, idempotencyKey) =>
    requestApi<JournalEntry>({
      options,
      request: { path: DRAFT_ENTRIES_PATH, method: "POST", body, idempotencyKey },
    }),
  getTrialBalance: (query) =>
    requestApi<TrialBalance>({ options, request: { path: buildQueryPath(`${REPORTS_PATH}/trial-balance`, query) } }),
  getIncomeStatement: (query) =>
    requestApi<IncomeStatement>({
      options,
      request: { path: buildQueryPath(`${REPORTS_PATH}/income-statement`, query) },
    }),
  getBalanceSheet: (query) =>
    requestApi<BalanceSheet>({ options, request: { path: buildQueryPath(`${REPORTS_PATH}/balance-sheet`, query) } }),
  getAccountLedger: (accountId, search) =>
    requestApi<AccountLedger>({
      options,
      request: { path: buildQueryPath(`${ACCOUNTS_PATH}/${encodeURIComponent(accountId)}/ledger`, search) },
    }),
  checkHealth: () =>
    requestApi({ options, request: { path: HEALTH_PATH } }).then(
      () => true,
      () => false
    ),
});

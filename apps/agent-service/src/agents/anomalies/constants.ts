import { MCP_TOOL_NAMES } from "../shared/tools/constants.ts";

export const ANOMALIES_FINDER_ID = "tally-anomalies-finder";

export const ANOMALIES_JUDGE_ID = "tally-anomalies-judge";

/** Read-only: the finder looks through entries and history; it never drafts, posts or asks the user anything. */
export const ANOMALY_TOOL_NAMES: readonly string[] = [
  MCP_TOOL_NAMES.listAccounts,
  MCP_TOOL_NAMES.searchTransactions,
  MCP_TOOL_NAMES.getTransaction,
  MCP_TOOL_NAMES.getAccountLedger,
  MCP_TOOL_NAMES.listRecurringTransactions,
];

/** A check looks at entries dated in the last 30 days (today included); older ones are history. */
export const ANOMALY_DETECTION_PERIOD_DAYS = 30;

/** A check asked for while another runs waits at least this long before trying again, even with no delay set. */
export const ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS = 5_000;

/** The judge sees this much of the flagged account's history before the entry. */
export const JUDGE_HISTORY_DAYS = 120;

/** Ledger lines the judge reads: enough for months of weekly entries. */
export const JUDGE_HISTORY_LINES = 100;

/** How the shared time limit ends a run: the signal aborts with one of these. */
export const TIME_LIMIT_ERROR_NAMES: readonly string[] = ["TimeoutError", "AbortError"];

/** For the separate call that turns the finder's written answer into the findings schema. */
export const FINDINGS_STRUCTURING_INSTRUCTIONS =
  "List the findings in the answer exactly as written: the entry numbers, types, severities, titles and reasons. " +
  "Never add, drop or change a finding; an answer with no findings is an empty list.";

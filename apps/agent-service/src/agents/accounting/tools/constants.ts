import type { ConversationType, ReportResultKind } from "@spiich/shared";
import { MCP_TOOL_NAMES } from "../../shared/tools/constants.ts";

export const ASK_USER_TOOL = "ask_user";

/** Ask AI only: the alerts live in agent-service, so this tool reads them here, not through accounting-mcp. */
export const LIST_ANOMALIES_TOOL = "list_anomalies";

export const CREATE_DRAFT_ENTRY_TOOL = MCP_TOOL_NAMES.createDraftEntry;

export const SEARCH_TRANSACTIONS_TOOL = MCP_TOOL_NAMES.searchTransactions;

/** The report tools and the result each one shows under the answer. */
export const REPORT_RESULT_KINDS: Record<string, ReportResultKind> = {
  [MCP_TOOL_NAMES.getTrialBalance]: "trialBalance",
  [MCP_TOOL_NAMES.getIncomeStatement]: "incomeStatement",
  [MCP_TOOL_NAMES.getBalanceSheet]: "balanceSheet",
  [MCP_TOOL_NAMES.getAccountLedger]: "accountLedger",
};

/**
 * The accounting-mcp tools each conversation type may use; a tool on neither list (e.g. a new one) reaches neither.
 * Add with AI drafts entries and only needs an account's balance for "pay off…". Ask AI reads and reports, never writes.
 */
export const TOOLS_BY_CONVERSATION_TYPE: Record<ConversationType, readonly string[]> = {
  entry: [
    MCP_TOOL_NAMES.listAccounts,
    MCP_TOOL_NAMES.searchTransactions,
    MCP_TOOL_NAMES.getTransaction,
    MCP_TOOL_NAMES.getAccountLedger,
    MCP_TOOL_NAMES.createDraftEntry,
  ],
  chat: [
    MCP_TOOL_NAMES.listAccounts,
    MCP_TOOL_NAMES.searchTransactions,
    MCP_TOOL_NAMES.getTransaction,
    MCP_TOOL_NAMES.getTrialBalance,
    MCP_TOOL_NAMES.getIncomeStatement,
    MCP_TOOL_NAMES.getBalanceSheet,
    MCP_TOOL_NAMES.getAccountLedger,
  ],
};

export const MAX_QUESTION_OPTIONS = 5;

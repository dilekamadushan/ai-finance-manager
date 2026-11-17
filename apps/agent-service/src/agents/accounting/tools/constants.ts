import type { ConversationType, ReportResultKind } from "@spiich/shared";
import { MCP_TOOL_NAMES } from "../../shared/tools/constants.ts";

export const ASK_USER_TOOL = "ask_user";

export const SUGGEST_ACCOUNTS_TOOL = "suggest_accounts";

/** Tools that end the turn: the agent waits for the user after asking or suggesting. */
export const TURN_ENDING_TOOLS: readonly string[] = [ASK_USER_TOOL, SUGGEST_ACCOUNTS_TOOL];

/** An entry has at least one debit and one credit line. */
export const MIN_SUGGESTED_LINES = 2;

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

/** The accounting-mcp tools each conversation type may use; Ask AI and suggestions only read, Add with AI drafts. */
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
    MCP_TOOL_NAMES.listRecurringTransactions,
  ],
  suggestion: [MCP_TOOL_NAMES.listAccounts, MCP_TOOL_NAMES.searchTransactions],
};

export const MAX_QUESTION_OPTIONS = 5;

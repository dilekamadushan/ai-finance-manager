import type { Account, AccountSuggestion, AccountType, ConversationType, JournalEntry } from "@spiich/shared";

/** The real accounting-api, accounting-mcp and agent-service on the seeded demo data. */
export type EvalStack = {
  agentUrl: string;
  accountingApiUrl: string;
  accountsById: Map<string, Account>;
  close: () => Promise<void>;
};

/**
 * One request in a new conversation: `text`, then each of `followUps` in the same conversation. `answersQuestions`
 * answers Add with AI's questions with their first option (off to check that it asks).
 */
export type AgentTurnRequest = {
  stack: EvalStack;
  text: string;
  followUps?: string[];
  conversationType?: ConversationType;
  answersQuestions?: boolean;
};

/** What a request did, read from every reply it took; `log` is shown when a check fails. */
export type AgentTurn = {
  text: string;
  draft: JournalEntry | null;
  suggestedLines: AccountSuggestion[];
  toolsUsed: string[];
  resultKinds: string[];
  asked: boolean;
  hasUnsupportedClaims: boolean;
  log: string;
};

/** What the user posted an AI draft with: the description and the accounts by name, e.g. "6550 Contractors". */
export type EvalCorrection = { description: string; debitAccount: string; creditAccount: string };

export type Judgement = { answersTheQuestion: boolean; reasoning: string };

/** One eval file's result: how many cases passed, and why the others failed. */
export type SuiteScore = { suite: string; passed: number; total: number; failed: { name: string; reason: string }[] };

/** What an account means: its type, and a name pattern where the type isn't enough (e.g. /receivable/i). */
export type ExpectedAccount = { type?: AccountType; name?: RegExp };

export type ExpectedDraftAccounts = { debit: ExpectedAccount; credit: ExpectedAccount };

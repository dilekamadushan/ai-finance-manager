import type { z } from "zod";
import type { createAccountRequestSchema } from "./schemas/createAccountRequestSchema.ts";
import type { createEntryRequestSchema } from "./schemas/createEntryRequestSchema.ts";
import type { listEntriesQuerySchema } from "./schemas/listEntriesQuerySchema.ts";
import type { CONVERSATION_TYPES } from "./constants.ts";

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

export type EntryStatus = "draft" | "posted";

export type CurrencyCode = "SEK" | "USD" | "EUR" | "GBP";

/** Decimal amount as a string (e.g. "2400.00"); never a JS number. */
export type Money = string;

export type Account = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currency: CurrencyCode;
  archived: boolean;
};

export type EntrySide = "debit" | "credit";

export type JournalLine = {
  accountId: string;
  side: EntrySide;
  amount: Money;
  memo: string | null;
};

export type JournalEntry = {
  id: string;
  number: string;
  date: string;
  description: string;
  status: EntryStatus;
  currency: CurrencyCode;
  exchangeRate: string;
  total: Money;
  lines: JournalLine[];
  reversesId: string | null;
  reversedById: string | null;
  postedAt: string | null;
  createdAt: string;
};

export type JournalEntryPage = { items: JournalEntry[]; total: number; page: number; pageSize: number };

export type CreateAccountRequest = z.infer<typeof createAccountRequestSchema>;

export type CreateEntryRequest = z.input<typeof createEntryRequestSchema>;

export type ListEntriesQuery = z.output<typeof listEntriesQuerySchema>;

export type EntryStatusFilter = ListEntriesQuery["status"];

export type FieldError = { field: string; message: string };

export type ProblemDetails = {
  title: string;
  status: number;
  detail?: string;
  errors?: FieldError[];
  correlationId?: string;
};

export type ConversationType = (typeof CONVERSATION_TYPES)[number];

/** One AI conversation: an "entry" session in Add with AI, or a "chat" in Ask AI. */
export type Conversation = {
  id: string;
  title: string | null;
  type: ConversationType;
  createdAt: string;
  updatedAt: string;
};

export type AgentQuestion = { question: string; options: string[] };

/** Data a tool found, shown under the AI's answer: the numbers come from the API, not from the model. */
export type AgentResult = { kind: "transactions"; entries: JournalEntry[]; total: number };

/** One message of a conversation as the chat shows it; stored history and streamed replies use the same shape. */
export type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  question: AgentQuestion | null;
  results: AgentResult[];
};

export type ListConversationsQuery = { type?: ConversationType };

/** How a reply ended: an answer, a question waiting for the user, or the tool-call limit. */
export type AgentReplyEnd = "answered" | "asked" | "limit";

/** Server-sent events of one streamed reply, in order. `done` or `error` is always last. */
export type AgentStreamEvent =
  | { type: "text"; delta: string }
  | { type: "tool"; name: string; status: "started" | "finished" | "failed" }
  | ({ type: "question" } & AgentQuestion)
  | { type: "draft"; entry: JournalEntry }
  | { type: "result"; result: AgentResult }
  | { type: "error"; message: string; correlationId: string | null }
  | { type: "done"; end: AgentReplyEnd };

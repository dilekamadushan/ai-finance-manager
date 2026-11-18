import type { z } from "zod";
import type { createAccountRequestSchema } from "./schemas/createAccountRequestSchema.ts";
import type { updateAccountRequestSchema } from "./schemas/updateAccountRequestSchema.ts";
import type { recurringTransactionRequestSchema } from "./schemas/recurringTransactionRequestSchema.ts";
import type { createEntryRequestSchema } from "./schemas/createEntryRequestSchema.ts";
import type { listEntriesQuerySchema } from "./schemas/listEntriesQuerySchema.ts";
import type { accountLedgerQuerySchema } from "./schemas/accountLedgerQuerySchema.ts";
import type { reportAsOfQuerySchema } from "./schemas/reportAsOfQuerySchema.ts";
import type { reportPeriodQuerySchema } from "./schemas/reportPeriodQuerySchema.ts";
import type { dashboardTrendsQuerySchema } from "./schemas/dashboardTrendsQuerySchema.ts";
import type { dismissAnomalyRequestSchema } from "./schemas/dismissAnomalyRequestSchema.ts";
import type { accountCorrectionRequestSchema } from "./schemas/accountCorrectionRequestSchema.ts";
import type { messageFeedbackRequestSchema } from "./schemas/messageFeedbackRequestSchema.ts";
import type { listAnomaliesQuerySchema } from "./schemas/listAnomaliesQuerySchema.ts";
import type {
  ANOMALY_SEVERITIES,
  ANOMALY_TYPES,
  ANOMALY_STATUS_FILTERS,
  ANOMALY_STATUSES,
  CONVERSATION_TYPES,
  FEEDBACK_RATINGS,
  VERIFICATION_STATUSES,
  LIVE_UPDATE_EVENTS,
  RECURRING_FREQUENCIES,
} from "./constants.ts";

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

export type EntryStatus = "draft" | "posted";

export type CurrencyCode = "SEK" | "USD" | "EUR" | "GBP";

/** Decimal amount as a string (e.g. "2400.00"); never a JS number. */
export type Money = string;

/** `hasEntries`: a draft or posted entry uses the account, so its code and type are locked. */
export type Account = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currency: CurrencyCode;
  archived: boolean;
  hasEntries: boolean;
};

export type EntrySide = "debit" | "credit";

export type JournalLine = {
  accountId: string;
  side: EntrySide;
  amount: Money;
  memo: string | null;
};

/** A stored rate into the base currency: `rate` base units for 1 `currency`, in effect from `effectiveDate`. */
export type ExchangeRate = {
  currency: CurrencyCode;
  baseCurrency: CurrencyCode;
  rate: string;
  effectiveDate: string;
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
  /** The recurring recurring transaction that created this draft, if any. */
  recurringTransactionId: string | null;
  postedAt: string | null;
  createdAt: string;
};

export type JournalEntryPage = { items: JournalEntry[]; total: number; page: number; pageSize: number };

export type CreateAccountRequest = z.infer<typeof createAccountRequestSchema>;

export type UpdateAccountRequest = z.infer<typeof updateAccountRequestSchema>;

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

/** One AI conversation: an "entry" session in Add with AI, a "chat" in Ask AI, or the form's "suggestion" session. */
export type Conversation = {
  id: string;
  title: string | null;
  type: ConversationType;
  createdAt: string;
  updatedAt: string;
};

export type AgentQuestion = { question: string; options: string[] };

/** One line the AI suggests for a new entry: an account, its side and why. */
export type AccountSuggestion = { accountId: string; side: EntrySide; reason: string };

/** Data a tool found, shown under the AI's answer: the numbers come from the API, not from the model. */
export type AgentResult =
  | { kind: "transactions"; entries: JournalEntry[]; total: number }
  | { kind: "trialBalance"; report: TrialBalance }
  | { kind: "incomeStatement"; report: IncomeStatement }
  | { kind: "balanceSheet"; report: BalanceSheet }
  | { kind: "accountLedger"; report: AccountLedger };

export type ReportResultKind = Exclude<AgentResult["kind"], "transactions">;

export type FeedbackRating = (typeof FEEDBACK_RATINGS)[number];

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

/** A statement in an AI answer the records don't back, and why. */
export type UnbackedClaim = { claim: string; reason: string };

/** The warning an AI answer was shown with: the claims the records don't back, or that it couldn't be checked. */
export type AnswerVerification = { status: "unbacked"; claims: UnbackedClaim[] } | { status: "unchecked" };

/**
 * One message of a conversation as the chat shows it; stored history and streamed replies use the same shape. `id` is
 * set once the message is saved (a streamed reply gets it when it ends); `feedback` is the user's rating of a reply,
 * and `verification` the warning it was shown with.
 */
export type ChatMessage = {
  id?: string;
  feedback?: FeedbackRating | null;
  verification?: AnswerVerification | null;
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
  | { type: "suggestion"; lines: AccountSuggestion[] }
  | { type: "result"; result: AgentResult }
  | { type: "error"; message: string; correlationId: string | null }
  | { type: "verifying" }
  | { type: "verification"; verification: AnswerVerification }
  | { type: "done"; end: AgentReplyEnd; messageId?: string };

/** The account a report line is about, with the currency it holds its balance in. */
export type ReportAccount = {
  accountId: string;
  code: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
};

/** One account in the trial balance: its balance in the debit or the credit column, the other is zero. */
export type TrialBalanceRow = ReportAccount & { debit: Money; credit: Money; ownBalance: Money | null };

/** Every account with a balance on `asOf`, in the base currency; total debits equal total credits. */
export type TrialBalance = {
  asOf: string;
  currency: CurrencyCode;
  rows: TrialBalanceRow[];
  totalDebits: Money;
  totalCredits: Money;
  difference: Money;
};

/**
 * An account's balance in a report, on its normal side (positive when it holds what it normally holds). `ownBalance`
 * is the same balance in the account's own currency, for an account in another currency than the base; else null.
 */
export type ReportLine = ReportAccount & { amount: Money; ownBalance: Money | null };

export type ReportSection = { lines: ReportLine[]; total: Money };

/** Revenue minus expenses for a period (P&L). */
export type IncomeStatement = {
  from: string;
  to: string;
  currency: CurrencyCode;
  revenue: ReportSection;
  expenses: ReportSection;
  netIncome: Money;
};

/** What the business owns and owes on `asOf`. Profit not yet closed shows as current earnings in equity. */
export type BalanceSheet = {
  asOf: string;
  currency: CurrencyCode;
  assets: ReportSection;
  liabilities: ReportSection;
  equity: ReportSection;
  currentEarnings: Money;
  totalEquity: Money;
  totalLiabilitiesAndEquity: Money;
  difference: Money;
};

/** One posted line on an account, with the account's balance after it. */
export type AccountLedgerLine = {
  entryId: string;
  entryNumber: string;
  date: string;
  description: string;
  side: EntrySide;
  amount: Money;
  balance: Money;
  ownAmount: Money | null;
  ownBalance: Money | null;
};

/** An account's posted lines in a period with a running balance; the balances are correct on every page. */
export type AccountLedger = {
  account: ReportAccount;
  from: string;
  to: string;
  currency: CurrencyCode;
  openingBalance: Money;
  closingBalance: Money;
  ownOpeningBalance: Money | null;
  ownClosingBalance: Money | null;
  periodDebits: Money;
  periodCredits: Money;
  lines: AccountLedgerLine[];
  total: number;
  page: number;
  pageSize: number;
};

export type ReportAsOfQuery = z.output<typeof reportAsOfQuerySchema>;

export type ReportPeriodQuery = z.output<typeof reportPeriodQuerySchema>;

export type AccountLedgerQuery = z.output<typeof accountLedgerQuerySchema>;

export type AnomalyType = (typeof ANOMALY_TYPES)[number];

export type AnomalySeverity = (typeof ANOMALY_SEVERITIES)[number];

export type AnomalyStatus = (typeof ANOMALY_STATUSES)[number];

export type AnomalyStatusFilter = (typeof ANOMALY_STATUS_FILTERS)[number];

export type DismissedAnomaly = { id: string; status: "dismissed" };

/** The entry an alert is about, as the alert list and detail show it. */
export type AnomalyEntry = { id: string; number: string; date: string; description: string; total: Money };

/** One alert: its type, the judge's reason, and its entries (`relatedEntry` is a duplicate's other copy). */
export type Anomaly = {
  id: string;
  type: AnomalyType;
  severity: AnomalySeverity;
  title: string;
  reason: string;
  /** False when some figures in the reason couldn't be checked against the records; the alert is then low severity. */
  figuresChecked: boolean;
  status: AnomalyStatus;
  dismissNote: string | null;
  foundAt: string;
  entry: AnomalyEntry;
  relatedEntry: AnomalyEntry | null;
};

export type AnomalyList = { items: Anomaly[]; lastCheckedAt: string | null };

export type DismissAnomalyRequest = z.output<typeof dismissAnomalyRequestSchema>;

export type AccountCorrectionRequest = z.output<typeof accountCorrectionRequestSchema>;

export type MessageFeedbackRequest = z.input<typeof messageFeedbackRequestSchema>;

/** The user's saved rating of one AI reply. */
export type MessageFeedback = { messageId: string; rating: FeedbackRating; comment: string | null };

export type ListAnomaliesQuery = z.output<typeof listAnomaliesQuerySchema>;

/** What starting a check answers: "started", or "running" when one is already going for this user. */
/** "scheduled": a check after posting, which starts once the user has stopped posting for a moment. */
export type AnomalyDetectionStart = { status: "started" | "running" | "scheduled" };

/** `lastCheckFailed`: the latest check stopped with an error, so its results are missing. */
export type AnomalyDetectionStatus = { running: boolean; lastCheckFailed: boolean };

export type DashboardTrendsQuery = z.output<typeof dashboardTrendsQuerySchema>;

/** A figure now and in the period it is compared with; `changePercent` is null when the earlier figure was zero. */
export type DashboardFigure = { amount: Money; previous: Money; change: Money; changePercent: string | null };

/** This month so far (`from`–`to`) against the same days of last month (`compareFrom`–`compareTo`). */
export type DashboardPeriod = { from: string; to: string; compareFrom: string; compareTo: string };

/** One account's figure this month so far against the same days of last month. */
export type DashboardAccountChange = ReportAccount & DashboardFigure;

/** Cash is the 19xx bank accounts: its `previous` is the balance at the end of last month. */
export type DashboardKeyFigures = {
  cash: DashboardFigure;
  revenue: DashboardFigure;
  expenses: DashboardFigure;
  netIncome: DashboardFigure;
};

/** Over the last whole months: `averageMonthlyNet` and the margin; `runwayMonths` only when cash is shrinking. */
export type DashboardHealth = {
  averageMonthlyNet: Money;
  profitMarginPercent: string | null;
  runwayMonths: string | null;
  owedToYou: Money;
  youOwe: Money;
  draftCount: number;
};

export type DashboardYearToDate = { from: string; to: string; revenue: Money; expenses: Money; netIncome: Money };

export type DashboardSummary = {
  period: DashboardPeriod;
  keyFigures: DashboardKeyFigures;
  health: DashboardHealth;
  /** The revenue or expense account that moved most against the same days of last month. */
  biggestChange: DashboardAccountChange | null;
  yearToDate: DashboardYearToDate;
};

export type DashboardExpenseAmount = ReportAccount & { amount: Money };

/** One month of the trends; the last month is the current one so far. */
export type DashboardMonth = {
  month: string;
  from: string;
  to: string;
  revenue: Money;
  expenses: Money;
  netIncome: Money;
  cashIn: Money;
  cashOut: Money;
  cashAtEnd: Money;
  expensesByAccount: DashboardExpenseAmount[];
};

export type DashboardTrends = { months: DashboardMonth[] };

/** An account's balance today and how much it moved since the month began. */
export type DashboardAccountBalance = ReportAccount & { balance: Money; change: Money };

export type DashboardAccounts = {
  asOf: string;
  assets: DashboardAccountBalance[];
  liabilities: DashboardAccountBalance[];
  equity: DashboardAccountBalance[];
  /** All profit so far, as the balance sheet shows it in equity; `change` is this month's net income. */
  profitSoFar: { balance: Money; change: Money };
  /** The biggest expense accounts this month so far against the same days of last month. */
  topExpenses: DashboardAccountChange[];
};

export type LiveUpdateEvent = { type: (typeof LIVE_UPDATE_EVENTS)[keyof typeof LIVE_UPDATE_EVENTS] };

export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number];

export type RecurringTransactionRequest = z.input<typeof recurringTransactionRequestSchema>;

/** Active until paused; finished once its end date has passed and it has nothing left to create. */
export type RecurringTransactionStatus = "active" | "paused" | "finished";

export type RecurringTransaction = {
  id: string;
  description: string;
  currency: CurrencyCode;
  frequency: RecurringFrequency;
  startDate: string;
  endDate: string | null;
  nextRunDate: string | null;
  status: RecurringTransactionStatus;
  total: Money;
  lines: JournalLine[];
};

/** Every user, for services that work for each of them (the nightly anomaly checks); internal only. */
export type UserList = { items: { id: string }[] };

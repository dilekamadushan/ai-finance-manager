import type { RecurringFrequency, RecurringTransactionStatus } from "@spiich/shared";

export const RECURRING_PATH = "/recurring";

export const NEW_RECURRING_TRANSACTION_PATH = "/recurring/new";

export const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

export const STATUS_STYLES: Record<RecurringTransactionStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-info-soft text-info-text" },
  paused: { label: "Paused", className: "bg-surface-muted text-text-muted" },
  finished: { label: "Finished", className: "bg-surface-muted text-text-muted" },
};

export const LIST_SKELETON_ROWS: readonly (readonly string[])[] = Array.from({ length: 4 }, () => [
  "h-4 flex-1",
  "h-4 w-20",
  "h-4 w-24",
  "h-6 w-16 rounded-full",
]);

export const TRANSACTIONS_DRAFTS_PATH = "/transactions?status=draft";

export const EDITOR_SKELETON_ROWS: readonly (readonly string[])[] = [
  ["h-11 w-40", "h-11 flex-1", "h-11 w-36"],
  ["h-11 flex-1", "h-11 flex-1"],
  ["h-11 flex-1", "h-11 w-28", "h-11 w-28"],
  ["h-11 flex-1", "h-11 w-28", "h-11 w-28"],
];

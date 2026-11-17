import type { RecurringTransactionRequest } from "@spiich/shared";

/** One user action: a new key per click, reused if that same request is retried. */
export type SaveRecurringTransactionOptions = { request: RecurringTransactionRequest; idempotencyKey: string };

export type RecurringTransactionActionOptions = { recurringTransactionId: string; idempotencyKey: string };

/** The whole recurring transaction; it applies from today on. */
export type ReplaceRecurringTransactionOptions = RecurringTransactionActionOptions & {
  request: RecurringTransactionRequest;
};

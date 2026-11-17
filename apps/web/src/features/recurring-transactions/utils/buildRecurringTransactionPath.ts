import { RECURRING_PATH } from "../constants.ts";

export const buildRecurringTransactionPath = (recurringTransactionId: string) =>
  `${RECURRING_PATH}/${recurringTransactionId}`;

import type { RecurringTransactionRequest } from "@spiich/shared";
import { buildEntryRequest } from "@/features/entries/index.ts";
import type { RecurringFormValues } from "../types.ts";

/** The entry's description, currency and lines plus the schedule; its date is the start date, and there's no rate. */
export const buildRecurringRequest = ({
  frequency,
  endDate,
  ...entryValues
}: RecurringFormValues): RecurringTransactionRequest => {
  const entryRequest = buildEntryRequest(entryValues);

  return {
    description: entryRequest.description,
    currency: entryRequest.currency,
    lines: entryRequest.lines,
    frequency,
    startDate: entryRequest.date,
    endDate: endDate || null,
  };
};

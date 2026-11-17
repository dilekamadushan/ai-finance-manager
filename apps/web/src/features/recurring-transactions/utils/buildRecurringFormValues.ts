import type { RecurringTransaction } from "@spiich/shared";
import { createEmptyEntryValues } from "@/features/entries/index.ts";
import { formatPlainAmount } from "@/lib/money/formatPlainAmount.ts";
import type { RecurringFormValues } from "../types.ts";

/** As form values: the start date in the date field, no rate; a new one is monthly from today. */
export const buildRecurringFormValues = (recurringTransaction: RecurringTransaction | null): RecurringFormValues => {
  if (!recurringTransaction) return { ...createEmptyEntryValues(), frequency: "monthly", endDate: "" };

  return {
    date: recurringTransaction.startDate,
    description: recurringTransaction.description,
    currency: recurringTransaction.currency,
    exchangeRate: "1",
    lines: recurringTransaction.lines.map((line) => ({
      accountId: line.accountId,
      debit: line.side === "debit" ? formatPlainAmount(line.amount) : "",
      credit: line.side === "credit" ? formatPlainAmount(line.amount) : "",
      memo: line.memo ?? "",
    })),
    frequency: recurringTransaction.frequency,
    endDate: recurringTransaction.endDate ?? "",
  };
};

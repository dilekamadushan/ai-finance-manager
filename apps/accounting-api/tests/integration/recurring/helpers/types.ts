import type { RecurringFrequency } from "@spiich/shared";
import type { TestContext } from "../../../helpers/types.ts";

/** A recurring transaction saved straight to the database, so a test chooses its dates without a run at save. */
export type TestRecurringTransaction = {
  context: TestContext;
  description: string;
  currency: string;
  frequency: RecurringFrequency;
  startDate: string;
  endDate?: string;
  lines: { accountId: string; side: "debit" | "credit"; amount: string }[];
};

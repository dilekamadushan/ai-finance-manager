import type { TestContext } from "../../../helpers/types.ts";

export type StoredEntryFilter = { context: TestContext; description: string };

/** A line as saved: its own amount, never converted. */
export type StoredLine = { accountId: string; side: "debit" | "credit"; amount: string };

/** An entry exactly as the tables hold it, with its lines in order. */
export type StoredEntry = {
  id: string;
  status: "draft" | "posted";
  currency: string;
  exchangeRate: string;
  reversesId: string | null;
  postedAt: Date | null;
  lines: StoredLine[];
};

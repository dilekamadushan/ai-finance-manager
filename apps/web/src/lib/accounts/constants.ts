import type { AccountType, EntrySide } from "@spiich/shared";

/** One account's type, shown under its name. */
export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  asset: "Asset",
  liability: "Liability",
  equity: "Equity",
  revenue: "Revenue",
  expense: "Expense",
};

/** A line's side in short, as accountants write it: "Dr 5010 Office rent". */
export const ENTRY_SIDE_SHORT_LABELS: Record<EntrySide, string> = { debit: "Dr", credit: "Cr" };

/** The chart of accounts' sections, in the order reports and pickers list them. */
export const ACCOUNT_TYPE_GROUPS: readonly { type: AccountType; label: string }[] = [
  { type: "asset", label: "Assets" },
  { type: "liability", label: "Liabilities" },
  { type: "equity", label: "Equity" },
  { type: "revenue", label: "Revenue" },
  { type: "expense", label: "Expenses" },
];

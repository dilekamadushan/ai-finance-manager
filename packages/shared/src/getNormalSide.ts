import { DEBIT_NORMAL_ACCOUNT_TYPES } from "./constants.ts";
import type { AccountType, EntrySide } from "./types.ts";

/** The side that increases an account: debits for assets and expenses, credits for liabilities, equity and revenue. */
export const getNormalSide = (type: AccountType): EntrySide =>
  DEBIT_NORMAL_ACCOUNT_TYPES.includes(type) ? "debit" : "credit";

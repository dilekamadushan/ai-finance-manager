import type { AccountType, CurrencyCode } from "./types.ts";

export const BASE_CURRENCY: CurrencyCode = "USD";

export const CURRENCIES: readonly CurrencyCode[] = ["USD", "EUR", "GBP"];

export const DEBIT_NORMAL_ACCOUNT_TYPES: readonly AccountType[] = ["asset", "expense"];

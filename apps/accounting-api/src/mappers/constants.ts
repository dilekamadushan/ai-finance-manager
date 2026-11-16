import type { EntrySide } from "@spiich/shared";

/** Money is stored as NUMERIC(19,4); totals keep the same four decimals. */
export const MONEY_SCALE = 4;

export const ISO_DATE_LENGTH = 10;

export const OPPOSITE_SIDE: Record<EntrySide, EntrySide> = { debit: "credit", credit: "debit" };

/** In the BAS chart of accounts, 19xx are cash and bank accounts and 15xx money customers owe. */
export const CASH_ACCOUNT_CODE_PREFIX = "19";

export const RECEIVABLE_ACCOUNT_CODE_PREFIX = "15";

/** Percentages keep one decimal. */
export const PERCENT_SCALE = 1;

export const PERCENT = 100;

export const TOP_EXPENSE_COUNT = 5;

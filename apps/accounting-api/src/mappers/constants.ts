import type { EntrySide } from "@spiich/shared";

/** Money is stored as NUMERIC(19,4); totals keep the same four decimals. */
export const MONEY_SCALE = 4;

export const ISO_DATE_LENGTH = 10;

export const OPPOSITE_SIDE: Record<EntrySide, EntrySide> = { debit: "credit", credit: "debit" };

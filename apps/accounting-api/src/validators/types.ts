import type { AccountType } from "@spiich/shared";
import type { LineInput } from "../mappers/types.ts";
import type { CurrencyRef, LineAccount } from "../repositories/types.ts";

export type ParentCheck = { type: AccountType };

/** A report period once the defaults are filled in. */
export type ReportPeriod = { from: string; to: string };

/** `currency` is null when the requested code doesn't exist; `base` is the user's base currency. */
export type EntryCurrencyCheck = { base: CurrencyRef | null; currency: CurrencyRef | null; exchangeRate?: string };

export type EntryCurrency = { currency: CurrencyRef; base: CurrencyRef; exchangeRate: string };

/** The lines and the accounts the service read for them (missing ids are simply absent). */
export type LineAccountCheck = { lines: LineInput[]; accounts: LineAccount[]; entryCurrency: EntryCurrency };

import type { AccountType } from "@spiich/shared";
import type { DatabaseExecutor } from "../db/types.ts";
import type { LineInput } from "../mappers/types.ts";
import type { CurrencyRef } from "../repositories/types.ts";

export type ParentCheck = { databaseExecutor: DatabaseExecutor; userId: string; parentId: string; type: AccountType };

export type CurrencyChoice = { databaseExecutor: DatabaseExecutor; userId: string; currencyCode: string | undefined };

export type EntryCurrencyRequest = {
  databaseExecutor: DatabaseExecutor;
  userId: string;
  currencyCode?: string;
  exchangeRate?: string;
};

export type EntryCurrency = { currency: CurrencyRef; base: CurrencyRef; exchangeRate: string };

export type LineAccountCheck = {
  databaseExecutor: DatabaseExecutor;
  userId: string;
  lines: LineInput[];
  allowedCurrencyIds: string[];
};

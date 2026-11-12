import type { CurrencyCode, JournalLine } from "@spiich/shared";

export type NewEntryRequest = {
  date: string;
  description: string;
  currency: CurrencyCode;
  exchangeRate: string;
  lines: JournalLine[];
  post: boolean;
};

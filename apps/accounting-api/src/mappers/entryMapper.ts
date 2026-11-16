import type { CurrencyCode, EntrySide, JournalEntry, ListEntriesQuery } from "@spiich/shared";
import { ENTRY_NUMBER_PREFIX } from "@spiich/shared";
import Big from "big.js";
import type { EntryHeader, EntryLineRow, EntryListFilter, NewEntry, NewLine } from "../repositories/types.ts";
import { ISO_DATE_LENGTH, MONEY_SCALE, OPPOSITE_SIDE } from "./constants.ts";
import type { LineInput, ReversalEntryInput } from "./types.ts";

export const sumSide = (lines: readonly Pick<LineInput, "side" | "amount">[], side: EntrySide) =>
  lines.filter((line) => line.side === side).reduce((total, line) => total.plus(line.amount), Big(0));

export const buildNewLines = (lines: readonly LineInput[]): NewLine[] =>
  lines.map((line, index) => ({
    lineNo: index + 1,
    accountId: line.accountId,
    side: line.side,
    amount: line.amount,
    memo: line.memo ?? null,
  }));

export const buildEntryResponse = (header: EntryHeader, lines: readonly EntryLineRow[]): JournalEntry => ({
  id: header.id,
  number: `${ENTRY_NUMBER_PREFIX}${header.number}`,
  date: header.entryDate,
  description: header.description,
  status: header.status,
  currency: header.currency as CurrencyCode,
  exchangeRate: header.exchangeRate,
  total: sumSide(lines, "debit").toFixed(MONEY_SCALE),
  lines: lines.map(({ accountId, side, amount, memo }) => ({ accountId, side, amount, memo })),
  reversesId: header.reversesId,
  reversedById: header.reversedById,
  postedAt: header.postedAt?.toISOString() ?? null,
  createdAt: header.createdAt.toISOString(),
});

export const buildEntryResponses = (headers: readonly EntryHeader[], lines: readonly EntryLineRow[]) =>
  headers.map((header) =>
    buildEntryResponse(
      header,
      lines.filter((line) => line.entryId === header.id)
    )
  );

export const buildEntryListFilter = (userId: string, query: ListEntriesQuery): EntryListFilter => ({
  userId,
  status: query.status,
  search: query.search,
  from: query.from ?? null,
  to: query.to ?? null,
  limit: query.pageSize,
  offset: (query.page - 1) * query.pageSize,
});

export const buildReversalLines = (lines: readonly LineInput[]) =>
  buildNewLines(lines.map((line) => ({ ...line, side: OPPOSITE_SIDE[line.side] })));

export const getTodayIsoDate = () => new Date().toISOString().slice(0, ISO_DATE_LENGTH);

/** The reversing entry for a posted one: same currency and rate, dated `entryDate`, pointing back at it. */
export const buildReversalEntry = ({ userId, original, currencyId, entryDate }: ReversalEntryInput): NewEntry => ({
  userId,
  entryDate,
  description: `Reversal of ${ENTRY_NUMBER_PREFIX}${original.number}`,
  currencyId,
  exchangeRate: original.exchangeRate,
  reversesId: original.id,
});

import { runInTransaction } from "../db/runInTransaction.ts";
import { createConflictError, createNotFoundError, createUnprocessableError } from "@spiich/errors";
import { ENTRY_NUMBER_PREFIX } from "@spiich/shared";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import {
  findEntryForUpdate,
  findEntryHeader,
  insertEntry,
  insertLines,
  markEntryPosted,
  selectEntryLines,
} from "../repositories/entriesRepository.ts";
import { buildReversalLines, getTodayIsoDate } from "../mappers/entryMapper.ts";
import { loadEntry } from "./entriesService.ts";
import type { ReverseEntryOptions } from "./types.ts";

export const reverseEntry = async ({ database, logger, userId, entryId, date }: ReverseEntryOptions) => {
  const reversal = await runInTransaction({ database, logger }, async (transaction) => {
    const locked = await findEntryForUpdate(transaction, { userId, entryId });

    if (!locked) throw createNotFoundError("Journal entry not found");

    if (locked.status !== "posted") {
      throw createUnprocessableError("Only posted entries can be reversed; delete or edit the draft instead");
    }

    const original = await findEntryHeader(transaction, { userId, entryId });

    if (original!.reversedById) throw createConflictError("This entry has already been reversed");

    const currency = await findCurrencyByCode(transaction, original!.currency);
    const lines = await selectEntryLines(transaction, [entryId]);

    const reversalId = await insertEntry(transaction, {
      userId,
      entryDate: date ?? getTodayIsoDate(),
      description: `Reversal of ${ENTRY_NUMBER_PREFIX}${original!.number}`,
      currencyId: currency!.id,
      exchangeRate: original!.exchangeRate,
      reversesId: entryId,
    });

    await insertLines(transaction, {
      entryId: reversalId,
      lines: buildReversalLines(lines),
    });

    await markEntryPosted(transaction, reversalId);

    return loadEntry(transaction, { userId, entryId: reversalId });
  });

  logger.info({ entryId, reversalId: reversal.id, number: reversal.number }, "entry reversed");

  return reversal;
};

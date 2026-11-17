import { runInTransaction } from "../db/runInTransaction.ts";
import { sendLedgerChange } from "../repositories/changesRepository.ts";
import { getTodayIsoDate } from "@spiich/shared";
import { buildReversalEntry, buildReversalLines } from "../mappers/entryMapper.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import {
  findEntryForUpdate,
  findEntryHeader,
  insertEntry,
  insertLines,
  markEntryPosted,
  selectEntryLines,
} from "../repositories/entriesRepository.ts";
import { assertCurrencyFound } from "../validators/accountValidator.ts";
import { assertCanReverse } from "../validators/entryValidator.ts";
import { loadEntry } from "./entriesService.ts";
import type { ReverseEntryOptions } from "./types.ts";

// The checks run inside the transaction, on the locked entry, so two requests can't reverse it at once.
export const reverseEntry = async ({ dbClient, logger, userId, entryId, date }: ReverseEntryOptions) => {
  const entryRef = { userId, entryId };
  const reversalDate = date ?? getTodayIsoDate();

  const reversal = await runInTransaction({ dbClient, logger, operation: "reverseEntry" }, async (transaction) => {
    await findEntryForUpdate(transaction, entryRef);

    const entryHeader = await findEntryHeader(transaction, entryRef);

    const original = assertCanReverse(entryHeader);
    const originalCurrency = await findCurrencyByCode(transaction, original.currency);
    const originalLines = await selectEntryLines(transaction, [entryId]);

    const currency = assertCurrencyFound(originalCurrency);

    const reversalId = await insertEntry(
      transaction,
      buildReversalEntry({ userId, original, currencyId: currency.id, entryDate: reversalDate })
    );

    await insertLines(transaction, { entryId: reversalId, lines: buildReversalLines(originalLines) });
    await markEntryPosted(transaction, reversalId);
    await sendLedgerChange(transaction, userId);

    return loadEntry(transaction, { userId, entryId: reversalId });
  });

  logger.info({ entryId, reversalId: reversal.id, number: reversal.number }, "entry reversed");

  return reversal;
};

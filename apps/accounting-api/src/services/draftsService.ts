import { runInTransaction } from "../db/runInTransaction.ts";
import { createConflictError, createNotFoundError } from "@spiich/errors";
import {
  findEntryForUpdate,
  findEntryHeader,
  markEntryPosted,
  selectEntryLines,
} from "../repositories/entriesRepository.ts";
import { loadEntry, saveNewEntry } from "./entriesService.ts";
import { assertBalanced, assertLineAccounts, resolveEntryCurrency } from "../validators/entryValidator.ts";
import type { CreateEntryOptions, EntryActionOptions } from "./types.ts";

// Drafts may be unbalanced; the balance is checked when they are posted.
export const createDraftEntry = async ({ database, logger, userId, request }: CreateEntryOptions) => {
  const entry = await runInTransaction({ database, logger }, (transaction) =>
    saveNewEntry({ databaseExecutor: transaction, userId, request, post: false })
  );

  logger.info({ entryId: entry.id, number: entry.number }, "draft entry created");

  return entry;
};

// Accounts are re-checked: one may have been archived since the draft was saved.
export const postEntry = async ({ database, logger, userId, entryId }: EntryActionOptions) => {
  const entry = await runInTransaction({ database, logger }, async (transaction) => {
    const locked = await findEntryForUpdate(transaction, { userId, entryId });

    if (!locked) throw createNotFoundError("Journal entry not found");

    if (locked.status === "posted") throw createConflictError("This entry is already posted");

    const header = await findEntryHeader(transaction, { userId, entryId });
    const lines = await selectEntryLines(transaction, [entryId]);
    const { currency, base } = await resolveEntryCurrency({
      databaseExecutor: transaction,
      userId,
      currencyCode: header!.currency,
      exchangeRate: header!.exchangeRate,
    });

    await assertLineAccounts({
      databaseExecutor: transaction,
      userId,
      lines,
      allowedCurrencyIds: [currency.id, base.id],
    });

    assertBalanced(lines);

    await markEntryPosted(transaction, entryId);

    return loadEntry(transaction, { userId, entryId });
  });

  logger.info(
    { entryId: entry.id, number: entry.number, total: entry.total, currency: entry.currency },
    "entry posted"
  );

  return entry;
};

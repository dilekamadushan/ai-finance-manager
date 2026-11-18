import { runInTransaction } from "../db/runInTransaction.ts";
import { buildNewLines } from "../mappers/entryMapper.ts";
import { sendLedgerChange } from "../repositories/changesRepository.ts";
import {
  deleteEntryLines,
  findEntryForUpdate,
  findEntryHeader,
  insertLines,
  markEntryPosted,
  selectEntryLines,
  updateEntryHeader,
} from "../repositories/entriesRepository.ts";
import { assertBalanced, assertCanPost, assertCanUpdateDraft } from "../validators/entryValidator.ts";
import {
  checkLineAccounts,
  loadEntry,
  loadEntryCurrency,
  loadSavedEntryCurrency,
  saveNewEntry,
} from "./entriesService.ts";
import type { CreateEntryOptions, EntryActionOptions, UpdateDraftOptions } from "./types.ts";

// Drafts may be unbalanced; the balance is checked when they are posted.
export const createDraftEntry = async ({ dbClient, logger, userId, request }: CreateEntryOptions) => {
  const draftEntry = await runInTransaction({ dbClient, logger, operation: "createDraftEntry" }, (transaction) =>
    saveNewEntry({ databaseExecutor: transaction, userId, request, post: false })
  );

  logger.info({ entryId: draftEntry.id, number: draftEntry.number }, "draft entry created");

  return draftEntry;
};

// Replaces a draft's date, description, currency and lines; it keeps its id and number. Drafts may be unbalanced.
export const updateDraftEntry = async ({ dbClient, logger, userId, entryId, request }: UpdateDraftOptions) => {
  const entryRef = { userId, entryId };

  const updatedDraft = await runInTransaction(
    { dbClient, logger, operation: "updateDraftEntry" },
    async (transaction) => {
      await findEntryForUpdate(transaction, entryRef);

      const entryHeader = await findEntryHeader(transaction, entryRef);

      assertCanUpdateDraft(entryHeader);

      const entryCurrency = await loadEntryCurrency(transaction, {
        userId,
        currencyCode: request.currency,
        onDate: request.date,
      });

      await checkLineAccounts(transaction, { userId, lines: request.lines, entryCurrency });

      await updateEntryHeader(transaction, {
        entryId,
        entryDate: request.date,
        description: request.description,
        currencyId: entryCurrency.currency.id,
        exchangeRate: entryCurrency.exchangeRate,
      });

      await deleteEntryLines(transaction, entryId);
      await insertLines(transaction, { entryId, lines: buildNewLines(request.lines) });
      await sendLedgerChange(transaction, userId);

      return loadEntry(transaction, entryRef);
    }
  );

  logger.info({ entryId: updatedDraft.id, number: updatedDraft.number }, "draft entry updated");

  return updatedDraft;
};

// The checks run inside the transaction, on the locked entry, so two requests can't post it at once.
// Accounts are checked again: one may have been archived since the draft was saved.
export const postEntry = async ({ dbClient, logger, userId, entryId }: EntryActionOptions) => {
  const entryRef = { userId, entryId };

  const postedEntry = await runInTransaction({ dbClient, logger, operation: "postEntry" }, async (transaction) => {
    await findEntryForUpdate(transaction, entryRef);

    const entryHeader = await findEntryHeader(transaction, entryRef);

    const draft = assertCanPost(entryHeader);
    const draftLines = await selectEntryLines(transaction, [entryId]);

    const entryCurrency = await loadSavedEntryCurrency(transaction, {
      userId,
      currencyCode: draft.currency,
      exchangeRate: draft.exchangeRate,
    });

    await checkLineAccounts(transaction, { userId, lines: draftLines, entryCurrency });

    assertBalanced(draftLines);

    await markEntryPosted(transaction, entryId);
    await sendLedgerChange(transaction, userId);

    return loadEntry(transaction, entryRef);
  });

  logger.info(
    { entryId: postedEntry.id, number: postedEntry.number, total: postedEntry.total, currency: postedEntry.currency },
    "entry posted"
  );

  return postedEntry;
};

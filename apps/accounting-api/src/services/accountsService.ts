import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import { buildAccountResponse, buildAccountResponses } from "../mappers/accountMapper.ts";
import {
  findAccountForUpdate,
  hasAccountEntries,
  insertAccount,
  selectAccountIdsWithEntries,
  selectAccounts,
  selectAccountTree,
  setAccountArchivedAt,
  updateAccountRow,
} from "../repositories/accountsRepository.ts";
import { sendLedgerChange } from "../repositories/changesRepository.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { selectAccountTotals } from "../repositories/reportsRepository.ts";
import type { FindAccountFilter } from "../repositories/types.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import {
  assertAccountFound,
  assertCanArchive,
  assertCanChangeAccount,
  assertCanChangeType,
  assertCanRestore,
  assertCurrencyFound,
  assertParentOutsideBranch,
  assertValidParent,
} from "../validators/accountValidator.ts";
import type { AccountActionOptions, CreateAccountOptions, ListAccountsOptions, UpdateAccountOptions } from "./types.ts";

/** The account as the API returns it, read inside the transaction that just changed it. */
const loadAccount = async (databaseExecutor: DatabaseExecutor, { userId, accountId }: FindAccountFilter) => {
  const [[accountRow], hasEntries] = await Promise.all([
    selectAccounts(databaseExecutor, { userId, includeArchived: true, accountId }),
    hasAccountEntries(databaseExecutor, accountId),
  ]);

  return buildAccountResponse(assertAccountFound(accountRow ?? null), hasEntries);
};

export const listAccounts = async ({ dbClient, logger, userId, includeArchived }: ListAccountsOptions) => {
  const [accountRows, accountIdsWithEntries] = await runDatabaseQuery(
    { dbClient, logger, operation: "listAccounts" },
    (databaseExecutor) =>
      Promise.all([
        selectAccounts(databaseExecutor, { userId, includeArchived }),
        selectAccountIdsWithEntries(databaseExecutor, userId),
      ])
  );

  return buildAccountResponses(accountRows, accountIdsWithEntries);
};

// The parent is locked while it's checked, so it can't be archived before the account is saved under it.
export const createAccount = async ({ dbClient, logger, userId, request }: CreateAccountOptions) => {
  const parentId = request.parentId ?? null;
  // Currencies are fixed reference data, so they're read before the transaction: nothing can change them.
  const requestedCurrency = await runDatabaseQuery(
    { dbClient, logger, operation: "createAccount" },
    (databaseExecutor) =>
      request.currency
        ? findCurrencyByCode(databaseExecutor, request.currency)
        : findUserBaseCurrency(databaseExecutor, userId)
  );
  const currency = assertCurrencyFound(requestedCurrency);

  const account = await runInTransaction({ dbClient, logger, operation: "createAccount" }, async (transaction) => {
    if (parentId) {
      const parentAccount = await findAccountForUpdate(transaction, { userId, accountId: parentId });

      assertValidParent(parentAccount, { type: request.type });
    }

    const insertedAccount = await insertAccount(transaction, {
      userId,
      code: request.code,
      name: request.name,
      type: request.type,
      parentId,
      currencyId: currency.id,
    });

    await sendLedgerChange(transaction, userId);

    return loadAccount(transaction, { userId, accountId: insertedAccount.id });
  });

  logger.info({ accountId: account.id, code: account.code, type: account.type }, "account created");

  return account;
};

// The account and its new parent are locked while checked, so no entry or other change can race this one.
export const updateAccount = async ({ dbClient, logger, userId, accountId, request }: UpdateAccountOptions) => {
  const account = await runInTransaction({ dbClient, logger, operation: "updateAccount" }, async (transaction) => {
    const lockedAccount = await findAccountForUpdate(transaction, { userId, accountId });

    const currentAccount = assertAccountFound(lockedAccount);
    const hasEntries = await hasAccountEntries(transaction, accountId);

    assertCanChangeAccount({ account: currentAccount, changes: request, hasEntries });

    const nextType = request.type ?? currentAccount.type;
    const nextParentId = request.parentId === undefined ? currentAccount.parentId : request.parentId;
    const tree = await selectAccountTree(transaction, userId);

    if (nextType !== currentAccount.type) assertCanChangeType(tree, accountId);

    if (nextParentId) {
      const parentAccount = await findAccountForUpdate(transaction, { userId, accountId: nextParentId });

      assertValidParent(parentAccount, { type: nextType });
      assertParentOutsideBranch({ accountId, parentId: nextParentId, tree });
    }

    await updateAccountRow(transaction, accountId, {
      code: request.code,
      name: request.name,
      type: request.type,
      parentId: request.parentId,
    });

    await sendLedgerChange(transaction, userId);

    return loadAccount(transaction, { userId, accountId });
  });

  logger.info({ accountId, changed: Object.keys(request) }, "account updated");

  return account;
};

export const archiveAccount = async ({ dbClient, logger, userId, accountId }: AccountActionOptions) => {
  const account = await runInTransaction({ dbClient, logger, operation: "archiveAccount" }, async (transaction) => {
    const lockedAccount = await findAccountForUpdate(transaction, { userId, accountId });

    const currentAccount = assertAccountFound(lockedAccount);

    const [tree, [accountTotals]] = await Promise.all([
      selectAccountTree(transaction, userId),
      selectAccountTotals(transaction, { userId, from: null, to: null, accountId }),
    ]);

    assertCanArchive({ account: currentAccount, tree, totals: accountTotals ?? null });

    await setAccountArchivedAt(transaction, { accountId, archivedAt: new Date() });
    await sendLedgerChange(transaction, userId);

    return loadAccount(transaction, { userId, accountId });
  });

  logger.info({ accountId, code: account.code }, "account archived");

  return account;
};

export const restoreAccount = async ({ dbClient, logger, userId, accountId }: AccountActionOptions) => {
  const account = await runInTransaction({ dbClient, logger, operation: "restoreAccount" }, async (transaction) => {
    const lockedAccount = await findAccountForUpdate(transaction, { userId, accountId });

    const currentAccount = assertAccountFound(lockedAccount);
    const tree = await selectAccountTree(transaction, userId);

    assertCanRestore({ account: currentAccount, tree });

    await setAccountArchivedAt(transaction, { accountId, archivedAt: null });
    await sendLedgerChange(transaction, userId);

    return loadAccount(transaction, { userId, accountId });
  });

  logger.info({ accountId, code: account.code }, "account restored");

  return account;
};

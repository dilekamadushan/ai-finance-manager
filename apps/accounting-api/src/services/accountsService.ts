import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import { buildAccountResponse } from "../mappers/accountMapper.ts";
import { findAccount, insertAccount, selectAccounts } from "../repositories/accountsRepository.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import { assertCurrencyFound, assertValidParent } from "../validators/accountValidator.ts";
import type { CreateAccountOptions, ListAccountsOptions } from "./types.ts";

export const listAccounts = async ({ database, logger, userId, includeArchived }: ListAccountsOptions) => {
  const accountRows = await runDatabaseQuery({ database, logger, operation: "listAccounts" }, (databaseExecutor) =>
    selectAccounts(databaseExecutor, { userId, includeArchived })
  );

  return accountRows.map(buildAccountResponse);
};

// The parent and currency are checked inside the transaction, so they can't change before the account is saved.
export const createAccount = async ({ database, logger, userId, request }: CreateAccountOptions) => {
  const parentId = request.parentId ?? null;

  const { insertedAccount, accountCurrency } = await runInTransaction(
    { database, logger, operation: "createAccount" },
    async (transaction) => {
      if (parentId) {
        const parentAccount = await findAccount(transaction, { userId, accountId: parentId });

        assertValidParent(parentAccount, { type: request.type });
      }

      const requestedCurrency = request.currency
        ? await findCurrencyByCode(transaction, request.currency)
        : await findUserBaseCurrency(transaction, userId);
      const currency = assertCurrencyFound(requestedCurrency);

      const inserted = await insertAccount(transaction, {
        userId,
        code: request.code,
        name: request.name,
        type: request.type,
        parentId,
        currencyId: currency.id,
      });

      return { insertedAccount: inserted, accountCurrency: currency };
    }
  );

  const account = buildAccountResponse({
    id: insertedAccount.id,
    code: request.code,
    name: request.name,
    type: request.type,
    parentId,
    currency: accountCurrency.code,
    archivedAt: insertedAccount.archivedAt,
  });

  logger.info({ accountId: account.id, code: account.code, type: account.type }, "account created");

  return account;
};

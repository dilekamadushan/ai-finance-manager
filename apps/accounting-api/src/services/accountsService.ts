import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import { buildAccountResponse } from "../mappers/accountMapper.ts";
import { insertAccount, selectAccounts } from "../repositories/accountsRepository.ts";
import { assertValidParent, resolveAccountCurrency } from "../validators/accountValidator.ts";
import type { CreateAccountOptions, ListAccountsOptions } from "./types.ts";

export const listAccounts = async ({ database, logger, userId, includeArchived }: ListAccountsOptions) => {
  const rows = await runDatabaseQuery({ database, logger }, (databaseExecutor) =>
    selectAccounts(databaseExecutor, { userId, includeArchived })
  );

  return rows.map(buildAccountResponse);
};

export const createAccount = async ({ database, logger, userId, request }: CreateAccountOptions) => {
  const account = await runInTransaction({ database, logger }, async (transaction) => {
    const parentId = request.parentId ?? null;

    if (parentId) await assertValidParent({ databaseExecutor: transaction, userId, parentId, type: request.type });

    const currency = await resolveAccountCurrency({
      databaseExecutor: transaction,
      userId,
      currencyCode: request.currency,
    });

    const inserted = await insertAccount(transaction, {
      userId,
      code: request.code,
      name: request.name,
      type: request.type,
      parentId,
      currencyId: currency.id,
    });

    return buildAccountResponse({
      id: inserted.id,
      code: request.code,
      name: request.name,
      type: request.type,
      parentId,
      currency: currency.code,
      archivedAt: inserted.archivedAt,
    });
  });

  logger.info({ accountId: account.id, code: account.code, type: account.type }, "account created");

  return account;
};

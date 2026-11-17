import { accountLedgerQuerySchema, createAccountRequestSchema, updateAccountRequestSchema } from "@spiich/shared";
import { Router } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { parseRequest } from "@spiich/middleware";
import {
  archiveAccount,
  createAccount,
  listAccounts,
  restoreAccount,
  updateAccount,
} from "../services/accountsService.ts";
import { getAccountLedger } from "../services/reportsService.ts";
import { accountParamsSchema } from "./accountParamsSchema.ts";
import type { AccountsDependencies } from "./types.ts";

export const createAccountsRouter = ({ dbClient, logger }: AccountsDependencies) => {
  const router = Router();
  const accountsLogger = logger.child({ feature: "accounts" });
  const reportsLogger = logger.child({ feature: "reports" });

  router.get("/", async (request, response) => {
    const includeArchived = request.query.includeArchived === "true";
    const userId = request.userId;
    const accounts = await listAccounts({ dbClient, logger: accountsLogger, userId, includeArchived });

    response.json(accounts);
  });

  router.post("/", async (request, response) => {
    const parsedAccountBody = parseRequest(createAccountRequestSchema, request.body);
    const userId = request.userId;
    const account = await createAccount({ dbClient, logger: accountsLogger, userId, request: parsedAccountBody });

    response.status(HTTP_STATUS.created).json(account);
  });

  router.patch("/:accountId", async (request, response) => {
    const { accountId } = parseRequest(accountParamsSchema, request.params);
    const parsedAccountChanges = parseRequest(updateAccountRequestSchema, request.body);
    const userId = request.userId;
    const account = await updateAccount({
      dbClient,
      logger: accountsLogger,
      userId,
      accountId,
      request: parsedAccountChanges,
    });

    response.json(account);
  });

  router.post("/:accountId/archive", async (request, response) => {
    const { accountId } = parseRequest(accountParamsSchema, request.params);
    const userId = request.userId;
    const account = await archiveAccount({ dbClient, logger: accountsLogger, userId, accountId });

    response.json(account);
  });

  router.post("/:accountId/restore", async (request, response) => {
    const { accountId } = parseRequest(accountParamsSchema, request.params);
    const userId = request.userId;
    const account = await restoreAccount({ dbClient, logger: accountsLogger, userId, accountId });

    response.json(account);
  });

  router.get("/:accountId/ledger", async (request, response) => {
    const { accountId } = parseRequest(accountParamsSchema, request.params);

    const parsedLedgerQuery = parseRequest(accountLedgerQuerySchema, request.query);
    const userId = request.userId;
    const ledger = await getAccountLedger({
      dbClient,
      logger: reportsLogger,
      userId,
      accountId,
      query: parsedLedgerQuery,
    });

    response.json(ledger);
  });

  return router;
};

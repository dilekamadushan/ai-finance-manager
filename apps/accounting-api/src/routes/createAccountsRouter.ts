import { accountLedgerQuerySchema, createAccountRequestSchema } from "@spiich/shared";
import { Router } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { parseRequest } from "@spiich/middleware";
import { createAccount } from "../services/accountsService.ts";
import { listAccounts } from "../services/accountsService.ts";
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
    const parsedAccountsBody = parseRequest(createAccountRequestSchema, request.body);
    const userId = request.userId;
    const account = await createAccount({ dbClient, logger: accountsLogger, userId, request: parsedAccountsBody });

    response.status(HTTP_STATUS.created).json(account);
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

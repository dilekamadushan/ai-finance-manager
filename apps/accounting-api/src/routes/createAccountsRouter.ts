import { createAccountRequestSchema } from "@spiich/shared";
import { Router } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { getCurrentUserId } from "@spiich/middleware";
import { parseRequest } from "@spiich/errors";
import { createAccount } from "../services/accountsService.ts";
import { listAccounts } from "../services/accountsService.ts";
import type { AccountsDependencies } from "./types.ts";

export const createAccountsRouter = ({ database, logger }: AccountsDependencies) => {
  const router = Router();
  const accountsLogger = logger.child({ feature: "accounts" });

  router.get("/", async (request, response) => {
    const includeArchived = request.query.includeArchived === "true";

    response.json(
      await listAccounts({ database, logger: accountsLogger, userId: getCurrentUserId(request), includeArchived })
    );
  });

  router.post("/", async (request, response) => {
    const body = parseRequest(createAccountRequestSchema, request.body);
    const account = await createAccount({
      database,
      logger: accountsLogger,
      userId: getCurrentUserId(request),
      request: body,
    });

    response.status(HTTP_STATUS.created).json(account);
  });

  return router;
};

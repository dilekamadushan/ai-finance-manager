import { parseRequest } from "@spiich/middleware";
import { HTTP_STATUS, recurringTransactionRequestSchema } from "@spiich/shared";
import { Router } from "express";
import {
  createRecurringTransaction,
  listRecurringTransactions,
  pauseRecurringTransaction,
  replaceRecurringTransaction,
  resumeRecurringTransaction,
} from "../services/recurringTransactionsService.ts";
import { recurringTransactionParamsSchema } from "./recurringTransactionParamsSchema.ts";
import type { RecurringTransactionsDependencies } from "./types.ts";

/** Recurring transactions: list, add, replace (applies from today on), pause and resume. */
export const createRecurringTransactionsRouter = ({ dbClient, logger }: RecurringTransactionsDependencies) => {
  const router = Router();
  const recurringLogger = logger.child({ feature: "recurring" });

  router.get("/", async (request, response) => {
    const userId = request.userId;
    const recurringTransactions = await listRecurringTransactions({ dbClient, logger: recurringLogger, userId });

    response.json(recurringTransactions);
  });

  router.post("/", async (request, response) => {
    const parsedTemplateBody = parseRequest(recurringTransactionRequestSchema, request.body);
    const userId = request.userId;
    const recurringTransaction = await createRecurringTransaction({
      dbClient,
      logger: recurringLogger,
      userId,
      request: parsedTemplateBody,
    });

    response.status(HTTP_STATUS.created).json(recurringTransaction);
  });

  router.put("/:recurringTransactionId", async (request, response) => {
    const { recurringTransactionId } = parseRequest(recurringTransactionParamsSchema, request.params);
    const parsedTemplateBody = parseRequest(recurringTransactionRequestSchema, request.body);
    const userId = request.userId;
    const recurringTransaction = await replaceRecurringTransaction({
      dbClient,
      logger: recurringLogger,
      userId,
      recurringTransactionId,
      request: parsedTemplateBody,
    });

    response.json(recurringTransaction);
  });

  router.post("/:recurringTransactionId/pause", async (request, response) => {
    const { recurringTransactionId } = parseRequest(recurringTransactionParamsSchema, request.params);
    const userId = request.userId;
    const recurringTransaction = await pauseRecurringTransaction({
      dbClient,
      logger: recurringLogger,
      userId,
      recurringTransactionId,
    });

    response.json(recurringTransaction);
  });

  router.post("/:recurringTransactionId/resume", async (request, response) => {
    const { recurringTransactionId } = parseRequest(recurringTransactionParamsSchema, request.params);
    const userId = request.userId;
    const recurringTransaction = await resumeRecurringTransaction({
      dbClient,
      logger: recurringLogger,
      userId,
      recurringTransactionId,
    });

    response.json(recurringTransaction);
  });

  return router;
};

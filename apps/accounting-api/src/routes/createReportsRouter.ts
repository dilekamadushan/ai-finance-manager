import { parseRequest } from "@spiich/middleware";
import { reportAsOfQuerySchema, reportPeriodQuerySchema } from "@spiich/shared";
import { Router } from "express";
import { getBalanceSheet, getIncomeStatement, getTrialBalance } from "../services/reportsService.ts";
import type { ReportsDependencies } from "./types.ts";

export const createReportsRouter = ({ dbClient, logger }: ReportsDependencies) => {
  const router = Router();
  const reportsLogger = logger.child({ feature: "reports" });

  router.get("/trial-balance", async (request, response) => {
    const parsedTrialBalanceQuery = parseRequest(reportAsOfQuerySchema, request.query);

    const userId = request.userId;
    const trialBalance = await getTrialBalance({
      dbClient,
      logger: reportsLogger,
      userId,
      query: parsedTrialBalanceQuery,
    });

    response.json(trialBalance);
  });

  router.get("/income-statement", async (request, response) => {
    const parsedIncomeStatementQuery = parseRequest(reportPeriodQuerySchema, request.query);

    const userId = request.userId;
    const incomeStatement = await getIncomeStatement({
      dbClient,
      logger: reportsLogger,
      userId,
      query: parsedIncomeStatementQuery,
    });

    response.json(incomeStatement);
  });

  router.get("/balance-sheet", async (request, response) => {
    const parsedBalanceSheetQuery = parseRequest(reportAsOfQuerySchema, request.query);

    const userId = request.userId;

    const balanceSheet = await getBalanceSheet({
      dbClient,
      logger: reportsLogger,
      userId,
      query: parsedBalanceSheetQuery,
    });

    response.json(balanceSheet);
  });

  return router;
};

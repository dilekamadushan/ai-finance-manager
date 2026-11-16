import { createChangeStreamHandler, parseRequest } from "@spiich/middleware";
import { LIVE_UPDATE_EVENTS, dashboardTrendsQuerySchema, reportAsOfQuerySchema } from "@spiich/shared";
import { Router } from "express";
import { getDashboardAccounts, getDashboardSummary, getDashboardTrends } from "../services/dashboardService.ts";
import type { DashboardDependencies } from "./types.ts";

export const createDashboardRouter = ({ dbClient, ledgerChanges, logger }: DashboardDependencies) => {
  const router = Router();
  const dashboardLogger = logger.child({ feature: "dashboard" });

  router.get("/summary", async (request, response) => {
    const parsedSummaryQuery = parseRequest(reportAsOfQuerySchema, request.query);

    const userId = request.userId;
    const summary = await getDashboardSummary({ dbClient, logger: dashboardLogger, userId, query: parsedSummaryQuery });

    response.json(summary);
  });

  router.get("/trends", async (request, response) => {
    const parsedTrendsQuery = parseRequest(dashboardTrendsQuerySchema, request.query);

    const userId = request.userId;
    const trends = await getDashboardTrends({ dbClient, logger: dashboardLogger, userId, query: parsedTrendsQuery });

    response.json(trends);
  });

  router.get("/accounts", async (request, response) => {
    const parsedAccountsQuery = parseRequest(reportAsOfQuerySchema, request.query);

    const userId = request.userId;
    const accounts = await getDashboardAccounts({
      dbClient,
      logger: dashboardLogger,
      userId,
      query: parsedAccountsQuery,
    });

    response.json(accounts);
  });

  // Stays open: an event each time the user's entries change, so the dashboard refetches.
  router.get(
    "/events",
    createChangeStreamHandler({ changeSource: ledgerChanges, event: { type: LIVE_UPDATE_EVENTS.ledgerChanged } })
  );

  return router;
};

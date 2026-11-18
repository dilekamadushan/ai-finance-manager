import { parseRequest } from "@spiich/middleware";
import { latestExchangeRateQuerySchema } from "@spiich/shared";
import { Router } from "express";
import { getLatestExchangeRate } from "../services/exchangeRatesService.ts";
import type { ExchangeRatesDependencies } from "./types.ts";

export const createExchangeRatesRouter = ({ dbClient, logger }: ExchangeRatesDependencies) => {
  const router = Router();
  const exchangeRatesLogger = logger.child({ feature: "exchangeRates" });

  router.get("/latest", async (request, response) => {
    const parsedExchangeRateQuery = parseRequest(latestExchangeRateQuerySchema, request.query);

    const userId = request.userId;
    const exchangeRate = await getLatestExchangeRate({
      dbClient,
      logger: exchangeRatesLogger,
      userId,
      query: parsedExchangeRateQuery,
    });

    response.json(exchangeRate);
  });

  return router;
};

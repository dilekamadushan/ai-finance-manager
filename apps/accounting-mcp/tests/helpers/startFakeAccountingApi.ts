import type { AddressInfo } from "node:net";
import express from "express";
import { buildEntry } from "./buildEntry.ts";
import type { RecordedApiRequest } from "./types.ts";

/** A stand-in for accounting-api on a random port that records every request it receives. */
export const startFakeAccountingApi = async () => {
  const requests: RecordedApiRequest[] = [];
  const app = express();

  app.use(express.json());

  app.use((request, _response, next) => {
    requests.push({
      method: request.method,
      path: request.originalUrl,
      headers: request.headers as Record<string, string>,
      body: request.body,
    });

    next();
  });

  app.get("/api/health", (_request, response) => void response.json({ status: "ok" }));
  app.get("/api/accounts", (_request, response) => void response.json([]));
  app.post("/api/entries/drafts", (_request, response) => void response.status(201).json(buildEntry()));

  const server = app.listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

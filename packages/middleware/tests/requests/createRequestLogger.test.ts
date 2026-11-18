import express from "express";
import { createNotFoundError } from "@spiich/errors";
import { pino } from "pino";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createErrorHandler } from "../../src/errors/createErrorHandler.ts";
import { createRequestLogger } from "../../src/requests/createRequestLogger.ts";

const WARN_LEVEL = 40;
const INFO_LEVEL = 30;

const createTestApp = () => {
  const lines: Record<string, unknown>[] = [];
  const logger = pino({ level: "info" }, { write: (line: string) => void lines.push(JSON.parse(line)) });
  const app = express();

  app.use(createRequestLogger(logger, { ignorePaths: ["/health"] }));
  app.get("/ok", (_request, response) => void response.json({ ok: true }));
  app.get("/refused", (_request, response) => void response.status(400).json({ title: "Invalid request" }));
  app.get("/failed", (_request, response) => void response.status(500).json({ title: "Something went wrong" }));
  app.get("/health", (_request, response) => void response.json({ status: "ok" }));

  app.get("/accounts/missing", () => {
    throw createNotFoundError("Account not found");
  });

  app.use(createErrorHandler({ logger }));

  return { app, lines };
};

describe("createRequestLogger", () => {
  it("logs a refused request (4xx) at warn with its method, URL and status", async () => {
    const { app, lines } = createTestApp();

    await request(app).get("/refused?search=rent").expect(400);

    expect(lines).toEqual([
      expect.objectContaining({
        level: WARN_LEVEL,
        req: { method: "GET", url: "/refused?search=rent" },
        res: { statusCode: 400 },
        msg: "request completed",
      }),
    ]);
  });

  it("logs a normal request at info, and a 5xx at info because its error is logged where it happened", async () => {
    const { app, lines } = createTestApp();

    await request(app).get("/ok").expect(200);
    await request(app).get("/failed").expect(500);

    expect(lines.map((line) => line.level)).toEqual([INFO_LEVEL, INFO_LEVEL]);
  });

  it("skips the ignored paths", async () => {
    const { app, lines } = createTestApp();

    await request(app).get("/health").expect(200);

    expect(lines).toEqual([]);
  });

  it("puts the reason a request was refused on its warn line, from the error the route threw", async () => {
    const { app, lines } = createTestApp();

    await request(app).get("/accounts/missing").expect(404);

    expect(lines).toEqual([
      expect.objectContaining({
        level: WARN_LEVEL,
        req: { method: "GET", url: "/accounts/missing" },
        res: { statusCode: 404 },
        problem: "Account not found",
      }),
    ]);
  });
});

import express from "express";
import { pino } from "pino";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createErrorHandler } from "../../src/errors/createErrorHandler.ts";
import { createRequestTimeLimit } from "../../src/requests/createRequestTimeLimit.ts";

const logger = pino({ level: "silent" });

const createSlowApp = (handlerMs: number) => {
  const app = express();

  app.use(createRequestTimeLimit({ limitMs: 50, logger }));

  app.get("/slow", async (_request, response) => {
    await new Promise((resolve) => setTimeout(resolve, handlerMs));
    response.json({ done: true });
  });

  app.use(createErrorHandler({ logger }));

  return app;
};

describe("createRequestTimeLimit", () => {
  it("answers 503 when the handler takes too long", async () => {
    const response = await request(createSlowApp(200)).get("/slow").expect(503);

    expect(response.body.title).toBe("Request timed out");
  });

  it("leaves fast requests alone", async () => {
    await request(createSlowApp(5)).get("/slow").expect(200, { done: true });
  });
});

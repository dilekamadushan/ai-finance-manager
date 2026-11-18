import { DatabaseError, DomainError } from "@spiich/errors";
import express from "express";
import { pino } from "pino";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createErrorHandler } from "../../src/errors/createErrorHandler.ts";

const createTestApp = (error: unknown) => {
  const lines: string[] = [];
  const logger = pino({ level: "error" }, { write: (line: string) => void lines.push(line) });
  const app = express();

  app.get("/fail", () => {
    throw error;
  });

  app.use(createErrorHandler({ logger }));

  return { app, lines };
};

describe("createErrorHandler", () => {
  it("answers a DomainError with its own status as problem details, without logging it", async () => {
    const { app, lines } = createTestApp(new DomainError({ status: 409, title: "Conflict", detail: "Already posted" }));
    const response = await request(app).get("/fail").expect(409);

    expect(response.body).toMatchObject({ title: "Conflict", status: 409, detail: "Already posted" });
    expect(lines).toHaveLength(0);
  });

  it("answers a DatabaseError with 500 without logging it again", async () => {
    const { app, lines } = createTestApp(new DatabaseError(new Error("connection lost")));
    const response = await request(app).get("/fail").expect(500);

    expect(response.body.detail).not.toContain("connection lost");
    expect(lines).toHaveLength(0);
  });

  it("logs an unexpected error once and hides its details from the client", async () => {
    const { app, lines } = createTestApp(new TypeError("cannot read secret of undefined"));
    const response = await request(app).get("/fail").expect(500);

    expect(response.body).toMatchObject({ title: "Something went wrong", status: 500 });
    expect(JSON.stringify(response.body)).not.toContain("secret");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("unhandled error");
  });

  it("answers a body that isn't JSON with 400 and one too large with 413, without logging an error", async () => {
    const lines: string[] = [];
    const logger = pino({ level: "error" }, { write: (line: string) => void lines.push(line) });
    const app = express();

    app.use(express.json({ limit: "1kb" }));
    app.post("/echo", (_request, response) => void response.json({ ok: true }));
    app.use(createErrorHandler({ logger }));

    const malformed = await request(app)
      .post("/echo")
      .set("content-type", "application/json")
      .send("{bad json")
      .expect(400);
    const tooLarge = await request(app)
      .post("/echo")
      .set("content-type", "application/json")
      .send(JSON.stringify({ text: "x".repeat(2048) }))
      .expect(413);

    expect(malformed.body).toMatchObject({ status: 400, detail: "The request body isn't valid JSON" });
    expect(tooLarge.body).toMatchObject({ status: 413, detail: "The request body is too large" });
    expect(lines).toHaveLength(0);
  });
});

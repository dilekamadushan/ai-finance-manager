import express, { type Request } from "express";
import { pino } from "pino";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createErrorHandler } from "../../src/errors/createErrorHandler.ts";
import { createIdempotencyMiddleware } from "../../src/idempotency/createIdempotencyMiddleware.ts";
import { hashRequest } from "../../src/idempotency/hashRequest.ts";
import { requireIdempotencyKey } from "../../src/idempotency/requireIdempotencyKey.ts";
import type { IdempotencyRecord, IdempotencyStore } from "../../src/types.ts";

const logger = pino({ level: "silent" });
const KEY = "key-00000001";
let records: Map<string, IdempotencyRecord>;
let handlerCalls: number;

const createMemoryStore = (): IdempotencyStore => ({
  claim: async ({ key, requestHash }) => {
    if (records.has(key)) return false;

    records.set(key, { requestHash, status: "in_progress", responseStatus: null, responseBody: null });

    return true;
  },
  find: async ({ key }) => records.get(key) ?? null,
  save: async ({ key, responseStatus, responseBody }) => {
    records.set(key, { ...records.get(key)!, status: "completed", responseStatus, responseBody });
  },
  release: async ({ key }) => {
    records.delete(key);
  },
});

const createTestApp = () => {
  const app = express();

  app.use(express.json());

  app.use((request, _response, next) => {
    request.userId = "user-1";
    next();
  });

  app.use(createIdempotencyMiddleware({ store: createMemoryStore(), logger }));

  app.post("/entries", requireIdempotencyKey, (_request, response) => {
    handlerCalls += 1;
    response.status(201).json({ created: handlerCalls });
  });

  app.post("/broken", (_request, response) => {
    handlerCalls += 1;
    response.status(500).json({ title: "Something went wrong" });
  });

  app.use(createErrorHandler({ logger }));

  return app;
};

beforeEach(() => {
  records = new Map();
  handlerCalls = 0;
});

describe("createIdempotencyMiddleware", () => {
  it("runs the handler once and replays the saved response for a retry", async () => {
    const app = createTestApp();
    const first = await request(app).post("/entries").set("idempotency-key", KEY).send({ amount: "1" }).expect(201);
    const retry = await request(app).post("/entries").set("idempotency-key", KEY).send({ amount: "1" }).expect(201);

    expect(retry.body).toEqual(first.body);
    expect(retry.headers["idempotent-replayed"]).toBe("true");
    expect(handlerCalls).toBe(1);
  });

  it("rejects the same key with a different body with 422", async () => {
    const app = createTestApp();

    await request(app).post("/entries").set("idempotency-key", KEY).send({ amount: "1" }).expect(201);
    await request(app).post("/entries").set("idempotency-key", KEY).send({ amount: "2" }).expect(422);
  });

  it("answers 409 while the first request is still running", async () => {
    const requestHash = hashRequest({ method: "POST", originalUrl: "/entries", body: {} } as Request);

    records.set(KEY, { requestHash, status: "in_progress", responseStatus: null, responseBody: null });

    await request(createTestApp()).post("/entries").set("idempotency-key", KEY).send({}).expect(409);
    expect(handlerCalls).toBe(0);
  });

  it("frees the key after a server error so a retry runs again", async () => {
    const app = createTestApp();

    await request(app).post("/broken").set("idempotency-key", KEY).send({}).expect(500);
    await request(app).post("/broken").set("idempotency-key", KEY).send({}).expect(500);

    expect(handlerCalls).toBe(2);
  });

  it("rejects a malformed key with 400", async () => {
    await request(createTestApp()).post("/entries").set("idempotency-key", "short").send({}).expect(400);
  });
});

describe("requireIdempotencyKey", () => {
  it("answers 428 when a write has no key", async () => {
    const response = await request(createTestApp()).post("/entries").send({}).expect(428);

    expect(response.body.title).toBe("Idempotency-Key required");
    expect(handlerCalls).toBe(0);
  });
});

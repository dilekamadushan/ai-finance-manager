import type { DatabasePool } from "@spiich/db";
import type { Express } from "express";
import type request from "supertest";
import type { RateLimitConfig } from "@spiich/middleware";
import type { Database } from "../../src/db/types.ts";

export type TestContext = {
  app: Express;
  api: ReturnType<typeof request.agent>;
  database: Database;
  pool: DatabasePool;
  userId: string;
  close: () => Promise<void>;
};

export type TestContextOptions = { rateLimit?: RateLimitConfig };

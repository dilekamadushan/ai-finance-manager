import type { DatabasePool } from "@spiich/db";
import type { Express } from "express";
import type request from "supertest";
import type { ChangeSource, RateLimitConfig } from "@spiich/middleware";
import type { DbClient } from "../../src/db/types.ts";

export type TestContext = {
  app: Express;
  api: ReturnType<typeof request.agent>;
  dbClient: DbClient;
  pool: DatabasePool;
  userId: string;
  close: () => Promise<void>;
};

/** `ledgerChanges` is silent unless a test checks live updates with a real listener. */
export type TestContextOptions = { rateLimit?: RateLimitConfig; ledgerChanges?: ChangeSource };

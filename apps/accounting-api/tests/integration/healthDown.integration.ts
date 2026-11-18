import { createHealthPool, createPool } from "@spiich/db";
import { pino } from "pino";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { SILENT_CHANGE_SOURCE } from "../helpers/constants.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createDrizzleClient } from "../../src/db/createDrizzleClient.ts";
import { TEST_ACCOUNTING_API_KEY } from "../helpers/constants.ts";

const UNREACHABLE_DATABASE_URL = "postgres://postgres:wrong@localhost:1/nowhere";

describe("GET /api/health when the database is unreachable", () => {
  it("answers 503 without leaking the error, and logs the real cause", async () => {
    const logLines: string[] = [];
    const logger = pino({}, { write: (line: string) => logLines.push(line) });
    const pool = createPool({ connectionString: UNREACHABLE_DATABASE_URL, applicationName: "health-down-test" });
    const healthPool = createHealthPool(UNREACHABLE_DATABASE_URL, "health-down-test");
    const app = createApp({
      config: loadConfig({ DATABASE_URL: UNREACHABLE_DATABASE_URL, ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY }),
      dbClient: createDrizzleClient(pool),
      pool,
      healthPool,
      ledgerChanges: SILENT_CHANGE_SOURCE,
      logger,
    });

    const response = await request(app).get("/api/health").expect(503);

    expect(response.body).toEqual({ status: "unavailable", database: false });

    const warning = logLines
      .map((line) => JSON.parse(line))
      .find((line) => line.msg === "health check: database unreachable");

    expect(warning?.feature).toBe("health");
    expect(JSON.stringify(warning?.err)).toContain("ECONNREFUSED");

    await Promise.all([pool.end(), healthPool.end()]);
  });
});

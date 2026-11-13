import { createPool, readPgError } from "@spiich/db";
import { describe, expect, it } from "vitest";
import { TEST_DATABASE_URL } from "../../helpers/constants.ts";

const PG_QUERY_CANCELED = "57014";

describe("pool timeouts", () => {
  it("lets Postgres cancel a query that runs longer than the statement timeout", async () => {
    const pool = createPool({
      connectionString: TEST_DATABASE_URL,
      applicationName: "pool-timeout-test",
      timeouts: { statementMs: 100 },
    });

    const error = await pool.query("SELECT pg_sleep(2)").catch((caught: unknown) => caught);

    expect(readPgError(error)?.code).toBe(PG_QUERY_CANCELED);
    await pool.end();
  });
});

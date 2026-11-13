import { DEMO_USER_ID } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

const SEEDED_ACCOUNT_CODES = ["1510", "1930", "1940", "2081", "2440", "2890", "3001", "3041", "5010", "5410"];

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.close();
});

describe("demo books seed migration", () => {
  it("gives the demo user a chart of accounts", async () => {
    const result = await context.pool.query<{ code: string }>(
      "SELECT code FROM ledger.accounts WHERE user_id = $1 AND code = ANY($2)",
      [DEMO_USER_ID, SEEDED_ACCOUNT_CODES]
    );

    expect(result.rows.map((row) => row.code).sort()).toEqual(SEEDED_ACCOUNT_CODES);
  });

  it("posts balanced demo entries and keeps one draft", async () => {
    const result = await context.pool.query<{ status: string; entries: string; debits: string; credits: string }>(
      `SELECT e.status, count(DISTINCT e.id) AS entries,
              sum(l.amount) FILTER (WHERE l.side = 'debit') AS debits,
              sum(l.amount) FILTER (WHERE l.side = 'credit') AS credits
         FROM ledger.journal_entries e
         JOIN ledger.journal_lines l ON l.entry_id = e.id
        WHERE e.user_id = $1 AND e.description = ANY($2)
        GROUP BY e.status`,
      [DEMO_USER_ID, ["Owner investment", "Office rent, November", "Ad campaign, waiting for the invoice"]]
    );
    const byStatus = Object.fromEntries(result.rows.map((row) => [row.status, row]));

    expect(byStatus.posted).toMatchObject({ entries: "2", debits: "112000.0000", credits: "112000.0000" });
    expect(byStatus.draft).toMatchObject({ entries: "1" });
  });
});

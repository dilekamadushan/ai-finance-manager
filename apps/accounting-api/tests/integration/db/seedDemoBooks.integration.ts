import { DEMO_USER_ID } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

const SEEDED_ACCOUNT_CODES = ["1510", "1930", "1940", "2081", "2440", "2890", "3001", "3041", "5010", "5410"];
const RENT_ACCOUNT_CODE = "5010";
const GROCERIES_ACCOUNT_CODE = "7690";
const HISTORY_MONTHS = 6;
const MIN_DAYS_BETWEEN_RENTS = 15;
const DAYS_PER_WEEK = 7;
// The history's own entries; the anomalies seed adds deliberate mistakes on the same accounts.
const HISTORY_DESCRIPTION_PATTERNS = ["Office rent, %", "October salaries", "Office groceries and coffee, week %"];
const SOFTWARE_ACCOUNT_CODE = "5420";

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

  it("puts sub-accounts under parents of the same type, so the chart shows a tree", async () => {
    const result = await context.pool.query<{ code: string; parentCode: string; sameType: boolean }>(
      `SELECT child.code, parent.code AS "parentCode", child.type = parent.type AS "sameType"
         FROM ledger.accounts child
         JOIN ledger.accounts parent ON parent.id = child.parent_id
        WHERE child.user_id = $1 AND child.code = ANY($2)
        ORDER BY child.code`,
      [DEMO_USER_ID, ["1931", "1932", "5421", "5422", "6551", "6552"]]
    );

    expect(result.rows).toEqual([
      { code: "1931", parentCode: "1930", sameType: true },
      { code: "1932", parentCode: "1930", sameType: true },
      { code: "5421", parentCode: "5420", sameType: true },
      { code: "5422", parentCode: "5420", sameType: true },
      { code: "6551", parentCode: "6550", sameType: true },
      { code: "6552", parentCode: "6550", sameType: true },
    ]);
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

  it("adds six months of history: rent each month, groceries each week, nothing recorded twice", async () => {
    const result = await context.pool.query<{ code: string; entries: string; closestDays: number | null }>(
      `SELECT a.code, count(*) AS entries,
              min(next_date - entry_date) AS "closestDays"
         FROM (SELECT l.account_id, e.entry_date,
                      lead(e.entry_date) OVER (PARTITION BY l.account_id ORDER BY e.entry_date) AS next_date
                 FROM ledger.journal_entries e
                 JOIN ledger.journal_lines l ON l.entry_id = e.id AND l.side = 'debit'
                WHERE e.user_id = $1 AND e.status = 'posted' AND e.description LIKE ANY($3)) AS debits
         JOIN ledger.accounts a ON a.id = debits.account_id
        WHERE a.code = ANY($2)
        GROUP BY a.code`,
      [DEMO_USER_ID, [RENT_ACCOUNT_CODE, GROCERIES_ACCOUNT_CODE], HISTORY_DESCRIPTION_PATTERNS]
    );
    const byCode = Object.fromEntries(result.rows.map((row) => [row.code, row]));

    expect(Number(byCode[RENT_ACCOUNT_CODE]?.entries)).toBeGreaterThanOrEqual(HISTORY_MONTHS);
    expect(byCode[RENT_ACCOUNT_CODE]?.closestDays).toBeGreaterThanOrEqual(MIN_DAYS_BETWEEN_RENTS);
    expect(Number(byCode[GROCERIES_ACCOUNT_CODE]?.entries)).toBeGreaterThanOrEqual(HISTORY_MONTHS * 4);
    expect(byCode[GROCERIES_ACCOUNT_CODE]?.closestDays).toBe(DAYS_PER_WEEK);
  });

  it("plants two mistakes for the anomalies agent: groceries entered twice on one day, and a bill with an extra zero", async () => {
    const result = await context.pool.query<{ code: string; amount: string; sameDayCount: string }>(
      `SELECT a.code, l.amount::text AS amount,
              count(*) OVER (PARTITION BY a.code, e.entry_date, e.description) AS "sameDayCount"
         FROM ledger.journal_entries e
         JOIN ledger.journal_lines l ON l.entry_id = e.id AND l.side = 'debit'
         JOIN ledger.accounts a ON a.id = l.account_id
        WHERE e.user_id = $1 AND e.status = 'posted'
          AND e.description IN ('ICA groceries for the office', 'Design and code tools, extra licences')`,
      [DEMO_USER_ID]
    );

    expect(result.rows).toEqual(
      expect.arrayContaining([
        { code: GROCERIES_ACCOUNT_CODE, amount: "412.5000", sameDayCount: "2" },
        { code: SOFTWARE_ACCOUNT_CODE, amount: "18500.0000", sameDayCount: "1" },
      ])
    );
  });
});

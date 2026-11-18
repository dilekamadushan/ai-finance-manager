import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";
import { readStoredEntries } from "../entries/helpers/readStoredEntries.ts";
import type { StoredLine } from "../entries/helpers/types.ts";
import { insertRawEntry } from "./helpers/insertRawEntry.ts";

const BALANCED_CONSTRAINT = "journal_entry_balanced";

const IMMUTABLE_CONSTRAINT = "journal_entry_immutable";

let context: TestContext;
const accounts: Record<string, string> = {};

const buildRentLines = (debit: string, credit: string): StoredLine[] => [
  { accountId: accounts.rent, side: "debit", amount: debit },
  { accountId: accounts.bank, side: "credit", amount: credit },
];

beforeAll(async () => {
  context = await createTestContext();
  accounts.bank = (await context.api.post("/api/accounts").send({ code: "1930", name: "Bank", type: "asset" })).body.id;

  accounts.rent = (
    await context.api.post("/api/accounts").send({ code: "5010", name: "Rent", type: "expense" })
  ).body.id;
});

afterAll(async () => {
  await context.close();
});

describe("the ledger's own rules, written to with raw SQL around the API", () => {
  it("refuses to commit a posted entry whose debits and credits differ, and keeps nothing", async () => {
    const insert = insertRawEntry({
      context,
      description: "Raw unbalanced",
      status: "posted",
      lines: buildRentLines("100", "50"),
    });

    await expect(insert).rejects.toMatchObject({ constraint: BALANCED_CONSTRAINT });
    expect(await readStoredEntries({ context, description: "Raw unbalanced" })).toEqual([]);
  });

  it("refuses to commit a posted entry with one line", async () => {
    const insert = insertRawEntry({
      context,
      description: "Raw one line",
      status: "posted",
      lines: [{ accountId: accounts.rent, side: "debit", amount: "100" }],
    });

    await expect(insert).rejects.toMatchObject({ constraint: BALANCED_CONSTRAINT });
  });

  it("keeps a posted entry and its lines read-only: no edit, delete, new line or going back to draft", async () => {
    const entryId = await insertRawEntry({
      context,
      description: "Raw posted",
      status: "posted",
      lines: buildRentLines("100", "100"),
    });
    const changes = [
      ["UPDATE ledger.journal_entries SET description = 'Edited' WHERE id = $1", [entryId]],
      ["UPDATE ledger.journal_entries SET status = 'draft', posted_at = NULL WHERE id = $1", [entryId]],
      ["DELETE FROM ledger.journal_entries WHERE id = $1", [entryId]],
      ["UPDATE ledger.journal_lines SET amount = 999 WHERE entry_id = $1", [entryId]],
      ["DELETE FROM ledger.journal_lines WHERE entry_id = $1", [entryId]],
      [
        "INSERT INTO ledger.journal_lines (entry_id, line_no, account_id, side, amount) VALUES ($1, 3, $2, 'debit', 1)",
        [entryId, accounts.rent],
      ],
    ] as const;

    for (const [statement, values] of changes) {
      await expect(context.pool.query(statement, [...values])).rejects.toMatchObject({
        constraint: IMMUTABLE_CONSTRAINT,
      });
    }

    const [stored] = await readStoredEntries({ context, description: "Raw posted" });

    expect(stored).toMatchObject({ id: entryId, status: "posted" });
    expect(stored.lines.map((line) => line.amount)).toEqual(["100.0000", "100.0000"]);
  });

  it("lets a draft change freely, and posts it once it balances", async () => {
    const entryId = await insertRawEntry({
      context,
      description: "Raw draft",
      status: "draft",
      lines: buildRentLines("100", "50"),
    });

    await context.pool.query("UPDATE ledger.journal_lines SET amount = 100 WHERE entry_id = $1", [entryId]);

    await context.pool.query("UPDATE ledger.journal_entries SET status = 'posted', posted_at = now() WHERE id = $1", [
      entryId,
    ]);

    const [stored] = await readStoredEntries({ context, description: "Raw draft" });

    expect(stored).toMatchObject({ id: entryId, status: "posted" });
  });
});

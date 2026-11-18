import type { RawEntry } from "./types.ts";

/** Writes an entry straight to the tables, so only Postgres can refuse it; returns its id. */
export const insertRawEntry = async ({ context, description, status, lines }: RawEntry) => {
  const client = await context.pool.connect();

  try {
    await client.query("BEGIN");

    const entry = await client.query<{ id: string }>(
      `INSERT INTO ledger.journal_entries (user_id, entry_date, description, currency_id)
       VALUES ($1, '2026-11-12', $2, (SELECT id FROM ledger.currencies WHERE code = 'SEK'))
       RETURNING id`,
      [context.userId, description]
    );
    const entryId = entry.rows[0].id;

    for (const [index, line] of lines.entries()) {
      await client.query(
        "INSERT INTO ledger.journal_lines (entry_id, line_no, account_id, side, amount) VALUES ($1, $2, $3, $4, $5)",
        [entryId, index + 1, line.accountId, line.side, line.amount]
      );
    }

    if (status === "posted") {
      await client.query("UPDATE ledger.journal_entries SET status = 'posted', posted_at = now() WHERE id = $1", [
        entryId,
      ]);
    }

    await client.query("COMMIT");

    return entryId;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

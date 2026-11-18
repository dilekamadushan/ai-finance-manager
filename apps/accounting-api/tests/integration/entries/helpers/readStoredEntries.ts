import type { StoredEntry, StoredEntryFilter } from "./types.ts";

/** Reads the user's entries with this description straight from the tables, bypassing the API. */
export const readStoredEntries = async ({ context, description }: StoredEntryFilter) => {
  const result = await context.pool.query<StoredEntry>(
    `SELECT e.id,
            e.status,
            c.code AS currency,
            e.exchange_rate::text AS "exchangeRate",
            e.reverses_id AS "reversesId",
            e.posted_at AS "postedAt",
            coalesce(
              (SELECT json_agg(
                        json_build_object('accountId', l.account_id, 'side', l.side, 'amount', l.amount::text)
                        ORDER BY l.line_no)
                 FROM ledger.journal_lines l
                WHERE l.entry_id = e.id),
              '[]'
            ) AS lines
       FROM ledger.journal_entries e
       JOIN ledger.currencies c ON c.id = e.currency_id
      WHERE e.user_id = $1 AND e.description = $2
      ORDER BY e.number`,
    [context.userId, description]
  );

  return result.rows;
};

import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  numeric,
  text,
  timestamp,
  unique,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { currenciesTable } from "./currencies.ts";
import { entryStatus } from "./entryStatus.ts";
import { ledgerSchema } from "./ledgerSchema.ts";
import { usersTable } from "./users.ts";

/** One accounting transaction. Its lines must balance once posted; posted entries never change. */
export const journalEntriesTable = ledgerSchema.table(
  "journal_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    number: bigint("number", { mode: "number" }).notNull().generatedAlwaysAsIdentity({ startWith: 1001 }),
    entryDate: date("entry_date").notNull(),
    description: text("description").notNull(),
    status: entryStatus("status").notNull().default("draft"),
    currencyId: uuid("currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    // Rate from the entry currency to the user's base currency, saved as used.
    exchangeRate: numeric("exchange_rate", { precision: 18, scale: 8 }).notNull().default("1"),
    reversesId: uuid("reverses_id").references((): AnyPgColumn => journalEntriesTable.id, { onDelete: "restrict" }),
    postedAt: timestamp("posted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("journal_entries_user_number_unique").on(table.userId, table.number),
    unique("journal_entries_reverses_id_unique").on(table.reversesId),
    index("journal_entries_user_date_index").on(table.userId, table.entryDate),
    check("journal_entries_description_not_blank", sql`length(trim(${table.description})) > 0`),
    check("journal_entries_rate_positive", sql`${table.exchangeRate} > 0`),
    check("journal_entries_reverses_not_self", sql`${table.reversesId} <> ${table.id}`),
    check(
      "journal_entries_posted_at_matches_status",
      sql`(${table.status} = 'posted') = (${table.postedAt} IS NOT NULL)`
    ),
  ]
);

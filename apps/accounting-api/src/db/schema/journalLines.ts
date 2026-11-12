import { sql } from "drizzle-orm";
import { check, index, numeric, smallint, text, unique, uuid } from "drizzle-orm/pg-core";
import { accountsTable } from "./accounts.ts";
import { entrySide } from "./entrySide.ts";
import { journalEntriesTable } from "./journalEntries.ts";
import { ledgerSchema } from "./ledgerSchema.ts";

/** One account's part of an entry: a side and a positive amount in the entry's currency. */
export const journalLinesTable = ledgerSchema.table(
  "journal_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entryId: uuid("entry_id")
      .notNull()
      .references(() => journalEntriesTable.id, { onDelete: "cascade" }),
    lineNo: smallint("line_no").notNull(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accountsTable.id, { onDelete: "restrict" }),
    side: entrySide("side").notNull(),
    amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
    memo: text("memo"),
  },
  (table) => [
    unique("journal_lines_entry_line_unique").on(table.entryId, table.lineNo),
    index("journal_lines_account_id_index").on(table.accountId),
    check("journal_lines_amount_positive", sql`${table.amount} > 0`),
    check("journal_lines_line_no_positive", sql`${table.lineNo} > 0`),
  ]
);

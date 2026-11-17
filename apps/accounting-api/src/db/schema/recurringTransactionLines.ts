import { sql } from "drizzle-orm";
import { check, foreignKey, numeric, smallint, text, unique, uuid } from "drizzle-orm/pg-core";
import { accountsTable } from "./accounts.ts";
import { entrySide } from "./entrySide.ts";
import { ledgerSchema } from "./ledgerSchema.ts";
import { recurringTransactionsTable } from "./recurringTransactions.ts";

/** A recurring transaction's lines, copied onto each draft; replaced as a whole on edit. */
export const recurringTransactionLinesTable = ledgerSchema.table(
  "recurring_transaction_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recurringTransactionId: uuid("recurring_transaction_id").notNull(),
    lineNo: smallint("line_no").notNull(),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accountsTable.id, { onDelete: "restrict" }),
    side: entrySide("side").notNull(),
    amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
    memo: text("memo"),
  },
  (table) => [
    // Named here: the generated name is longer than Postgres's 63 characters.
    foreignKey({
      name: "recurring_transaction_lines_transaction_fk",
      columns: [table.recurringTransactionId],
      foreignColumns: [recurringTransactionsTable.id],
    }).onDelete("cascade"),
    unique("recurring_transaction_lines_line_unique").on(table.recurringTransactionId, table.lineNo),
    check("recurring_transaction_lines_amount_positive", sql`${table.amount} > 0`),
  ]
);

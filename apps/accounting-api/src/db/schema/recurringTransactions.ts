import { sql } from "drizzle-orm";
import { check, date, index, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { currenciesTable } from "./currencies.ts";
import { ledgerSchema } from "./ledgerSchema.ts";
import { recurringFrequency } from "./recurringFrequency.ts";
import { usersTable } from "./users.ts";

/** A transaction that repeats: each run saves a draft, at the exchange rate on its date. */
export const recurringTransactionsTable = ledgerSchema.table(
  "recurring_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    description: text("description").notNull(),
    currencyId: uuid("currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    frequency: recurringFrequency("frequency").notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date"),
    // The next date a draft is due; null once the end date has passed.
    nextRunDate: date("next_run_date"),
    pausedAt: timestamp("paused_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("recurring_transactions_next_run_index").on(table.nextRunDate),
    check("recurring_transactions_description_not_blank", sql`length(trim(${table.description})) > 0`),
    check(
      "recurring_transactions_end_after_start",
      sql`${table.endDate} IS NULL OR ${table.endDate} >= ${table.startDate}`
    ),
  ]
);

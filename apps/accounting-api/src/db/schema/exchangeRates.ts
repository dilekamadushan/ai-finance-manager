import { sql } from "drizzle-orm";
import { check, date, numeric, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { currenciesTable } from "./currencies.ts";
import { ledgerSchema } from "./ledgerSchema.ts";

/** Suggested rates by date; each journal entry stores the rate it actually used. */
export const exchangeRatesTable = ledgerSchema.table(
  "exchange_rates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fromCurrencyId: uuid("from_currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    toCurrencyId: uuid("to_currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    rate: numeric("rate", { precision: 18, scale: 8 }).notNull(),
    effectiveDate: date("effective_date").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("exchange_rates_pair_date_unique").on(table.fromCurrencyId, table.toCurrencyId, table.effectiveDate),
    check("exchange_rates_rate_positive", sql`${table.rate} > 0`),
    check("exchange_rates_different_currencies", sql`${table.fromCurrencyId} <> ${table.toCurrencyId}`),
  ]
);

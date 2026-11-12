import { sql } from "drizzle-orm";
import { text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { currenciesTable } from "./currencies.ts";
import { ledgerSchema } from "./ledgerSchema.ts";

/** Owner of a set of books. The API sets the base currency to SEK unless told otherwise. */
export const usersTable = ledgerSchema.table(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    baseCurrencyId: uuid("base_currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("users_email_unique").on(sql`lower(${table.email})`)]
);

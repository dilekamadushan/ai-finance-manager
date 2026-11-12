import { sql } from "drizzle-orm";
import { check, index, text, timestamp, uniqueIndex, uuid, varchar, type AnyPgColumn } from "drizzle-orm/pg-core";
import { accountType } from "./accountType.ts";
import { currenciesTable } from "./currencies.ts";
import { ledgerSchema } from "./ledgerSchema.ts";
import { usersTable } from "./users.ts";

export const accountsTable = ledgerSchema.table(
  "accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    code: varchar("code", { length: 10 }).notNull(),
    name: text("name").notNull(),
    type: accountType("type").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => accountsTable.id, { onDelete: "restrict" }),
    currencyId: uuid("currency_id")
      .notNull()
      .references(() => currenciesTable.id, { onDelete: "restrict" }),
    // Accounts with lines can't be deleted (lines reference them), only archived.
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("accounts_user_code_unique").on(table.userId, table.code),
    uniqueIndex("accounts_user_name_unique").on(table.userId, sql`lower(${table.name})`),
    index("accounts_parent_id_index").on(table.parentId),
    check("accounts_code_format", sql`${table.code} ~ '^[0-9]{3,10}$'`),
    check("accounts_parent_not_self", sql`${table.parentId} <> ${table.id}`),
  ]
);

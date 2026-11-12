import { sql } from "drizzle-orm";
import { char, check, smallint, text, uuid } from "drizzle-orm/pg-core";
import { ledgerSchema } from "./ledgerSchema.ts";

export const currenciesTable = ledgerSchema.table(
  "currencies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: char("code", { length: 3 }).notNull().unique("currencies_code_unique"),
    name: text("name").notNull(),
    minorUnits: smallint("minor_units").notNull().default(2),
  },
  (table) => [
    check("currencies_code_format", sql`${table.code} ~ '^[A-Z]{3}$'`),
    check("currencies_minor_units_range", sql`${table.minorUnits} BETWEEN 0 AND 4`),
  ]
);

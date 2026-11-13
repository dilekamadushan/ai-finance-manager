import { jsonb, smallint, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { idempotencyStatus } from "./idempotencyStatus.ts";
import { ledgerSchema } from "./ledgerSchema.ts";
import { usersTable } from "./users.ts";

export const idempotencyKeysTable = ledgerSchema.table(
  "idempotency_keys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    requestHash: text("request_hash").notNull(),
    status: idempotencyStatus("status").notNull().default("in_progress"),
    responseStatus: smallint("response_status"),
    responseBody: jsonb("response_body"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("idempotency_keys_user_key_unique").on(table.userId, table.key)]
);

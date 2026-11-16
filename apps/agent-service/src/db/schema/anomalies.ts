import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { anomalyDetectionRunsTable } from "./anomalyDetectionRuns.ts";
import { anomalySeverity } from "./anomalySeverity.ts";
import { anomalyStatus } from "./anomalyStatus.ts";
import { anomalyType } from "./anomalyType.ts";

/** Alerts the judge confirmed, with a snapshot of the entries they name (the ledger is another database). */
export const anomaliesTable = pgTable(
  "anomalies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    type: anomalyType("type").notNull(),
    severity: anomalySeverity("severity").notNull(),
    title: text("title").notNull(),
    reason: text("reason").notNull(),
    // False when the reason has figures the judge's evidence doesn't contain; the app shows a warning.
    figuresChecked: boolean("figures_checked").notNull().default(true),
    entryId: uuid("entry_id").notNull(),
    entryNumber: text("entry_number").notNull(),
    entryDate: date("entry_date").notNull(),
    entryDescription: text("entry_description").notNull(),
    entryTotal: numeric("entry_total", { precision: 19, scale: 4 }).notNull(),
    relatedEntryId: uuid("related_entry_id"),
    relatedEntryNumber: text("related_entry_number"),
    relatedEntryDate: date("related_entry_date"),
    relatedEntryDescription: text("related_entry_description"),
    relatedEntryTotal: numeric("related_entry_total", { precision: 19, scale: 4 }),
    status: anomalyStatus("status").notNull().default("open"),
    dismissNote: text("dismiss_note"),
    dismissedAt: timestamp("dismissed_at", { withTimezone: true }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    foundInRunId: uuid("found_in_run_id")
      .notNull()
      .references(() => anomalyDetectionRunsTable.id, { onDelete: "restrict" }),
    foundAt: timestamp("found_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // One alert per entry and type, so a later check never repeats one, open or dismissed.
    unique("anomalies_user_entry_type_unique").on(table.userId, table.entryId, table.type),
    // A duplicate pair is one alert whichever copy a check names first.
    uniqueIndex("anomalies_user_pair_unique")
      .on(
        table.userId,
        table.type,
        sql`least(${table.entryId}, ${table.relatedEntryId})`,
        sql`greatest(${table.entryId}, ${table.relatedEntryId})`
      )
      .where(sql`${table.relatedEntryId} IS NOT NULL`),
    index("anomalies_user_found_index").on(table.userId, table.foundAt),
    check("anomalies_title_not_blank", sql`length(trim(${table.title})) > 0`),
    check("anomalies_reason_not_blank", sql`length(trim(${table.reason})) > 0`),
    check("anomalies_duplicate_has_related", sql`${table.type} <> 'duplicate' OR ${table.relatedEntryId} IS NOT NULL`),
    check(
      "anomalies_related_snapshot_complete",
      sql`(${table.relatedEntryId} IS NULL) = (${table.relatedEntryNumber} IS NULL)
        AND (${table.relatedEntryId} IS NULL) = (${table.relatedEntryDate} IS NULL)
        AND (${table.relatedEntryId} IS NULL) = (${table.relatedEntryDescription} IS NULL)
        AND (${table.relatedEntryId} IS NULL) = (${table.relatedEntryTotal} IS NULL)`
    ),
    check(
      "anomalies_dismissed_at_matches_status",
      sql`(${table.status} = 'dismissed') = (${table.dismissedAt} IS NOT NULL)`
    ),
    check(
      "anomalies_resolved_at_matches_status",
      sql`(${table.status} = 'resolved') = (${table.resolvedAt} IS NOT NULL)`
    ),
  ]
);

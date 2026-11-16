import { sql } from "drizzle-orm";
import { check, date, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { anomalyDetectionRunStatus } from "./anomalyDetectionRunStatus.ts";
import { anomalyDetectionRunTrigger } from "./anomalyDetectionRunTrigger.ts";

/** One row per anomaly detection, scheduled or "Check now": what it covered, how it went, and what it kept at each step. */
export const anomalyDetectionRunsTable = pgTable(
  "anomaly_detection_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    trigger: anomalyDetectionRunTrigger("trigger").notNull(),
    status: anomalyDetectionRunStatus("status").notNull().default("running"),
    // The UTC day it started, for "one scheduled run per day".
    runDate: date("run_date").notNull(),
    periodFrom: date("period_from").notNull(),
    periodTo: date("period_to").notNull(),
    proposedCount: integer("proposed_count"),
    verifiedCount: integer("verified_count"),
    confirmedCount: integer("confirmed_count"),
    newAlertCount: integer("new_alert_count"),
    // A short reason for a failed run, never the raw error.
    failure: text("failure"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (table) => [
    // At most one check at a time per user, whatever started it.
    uniqueIndex("anomaly_detection_runs_one_running")
      .on(table.userId)
      .where(sql`${table.status} = 'running'`),
    // At most one scheduled check per user per day, even with several agent-service instances.
    uniqueIndex("anomaly_detection_runs_one_scheduled_per_day")
      .on(table.userId, table.runDate)
      .where(sql`${table.trigger} = 'scheduled'`),
    index("anomaly_detection_runs_user_started_index").on(table.userId, table.startedAt),
    check(
      "anomaly_detection_runs_finished_at_matches_status",
      sql`(${table.status} = 'running') = (${table.finishedAt} IS NULL)`
    ),
    check(
      "anomaly_detection_runs_failure_matches_status",
      sql`(${table.status} = 'failed') = (${table.failure} IS NOT NULL)`
    ),
    check(
      "anomaly_detection_runs_counts_when_finished",
      sql`(${table.status} = 'finished') = (${table.confirmedCount} IS NOT NULL AND ${table.newAlertCount} IS NOT NULL)`
    ),
  ]
);

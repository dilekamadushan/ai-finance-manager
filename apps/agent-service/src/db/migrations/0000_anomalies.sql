CREATE TYPE "public"."anomaly_severity" AS ENUM('high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."anomaly_status" AS ENUM('open', 'dismissed', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."anomaly_type" AS ENUM('duplicate', 'unusual_amount', 'unusual_pattern');--> statement-breakpoint
CREATE TYPE "public"."check_run_status" AS ENUM('running', 'finished', 'failed');--> statement-breakpoint
CREATE TYPE "public"."check_run_trigger" AS ENUM('scheduled', 'manual');--> statement-breakpoint
CREATE TABLE "anomalies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "anomaly_type" NOT NULL,
	"severity" "anomaly_severity" NOT NULL,
	"title" text NOT NULL,
	"reason" text NOT NULL,
	"figures_checked" boolean DEFAULT true NOT NULL,
	"entry_id" uuid NOT NULL,
	"entry_number" text NOT NULL,
	"entry_date" date NOT NULL,
	"entry_description" text NOT NULL,
	"entry_total" numeric(19, 4) NOT NULL,
	"related_entry_id" uuid,
	"related_entry_number" text,
	"related_entry_date" date,
	"related_entry_description" text,
	"related_entry_total" numeric(19, 4),
	"status" "anomaly_status" DEFAULT 'open' NOT NULL,
	"dismiss_note" text,
	"dismissed_at" timestamp with time zone,
	"resolved_at" timestamp with time zone,
	"found_in_run_id" uuid NOT NULL,
	"found_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "anomalies_user_entry_type_unique" UNIQUE("user_id","entry_id","type"),
	CONSTRAINT "anomalies_title_not_blank" CHECK (length(trim("anomalies"."title")) > 0),
	CONSTRAINT "anomalies_reason_not_blank" CHECK (length(trim("anomalies"."reason")) > 0),
	CONSTRAINT "anomalies_duplicate_has_related" CHECK ("anomalies"."type" <> 'duplicate' OR "anomalies"."related_entry_id" IS NOT NULL),
	CONSTRAINT "anomalies_related_snapshot_complete" CHECK (("anomalies"."related_entry_id" IS NULL) = ("anomalies"."related_entry_number" IS NULL)
        AND ("anomalies"."related_entry_id" IS NULL) = ("anomalies"."related_entry_date" IS NULL)
        AND ("anomalies"."related_entry_id" IS NULL) = ("anomalies"."related_entry_description" IS NULL)
        AND ("anomalies"."related_entry_id" IS NULL) = ("anomalies"."related_entry_total" IS NULL)),
	CONSTRAINT "anomalies_dismissed_at_matches_status" CHECK (("anomalies"."status" = 'dismissed') = ("anomalies"."dismissed_at" IS NOT NULL)),
	CONSTRAINT "anomalies_resolved_at_matches_status" CHECK (("anomalies"."status" = 'resolved') = ("anomalies"."resolved_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "anomaly_check_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"trigger" "check_run_trigger" NOT NULL,
	"status" "check_run_status" DEFAULT 'running' NOT NULL,
	"run_date" date NOT NULL,
	"period_from" date NOT NULL,
	"period_to" date NOT NULL,
	"proposed_count" integer,
	"verified_count" integer,
	"confirmed_count" integer,
	"new_alert_count" integer,
	"failure" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "anomaly_check_runs_finished_at_matches_status" CHECK (("anomaly_check_runs"."status" = 'running') = ("anomaly_check_runs"."finished_at" IS NULL)),
	CONSTRAINT "anomaly_check_runs_failure_matches_status" CHECK (("anomaly_check_runs"."status" = 'failed') = ("anomaly_check_runs"."failure" IS NOT NULL)),
	CONSTRAINT "anomaly_check_runs_counts_when_finished" CHECK (("anomaly_check_runs"."status" = 'finished') = ("anomaly_check_runs"."confirmed_count" IS NOT NULL AND "anomaly_check_runs"."new_alert_count" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "anomalies" ADD CONSTRAINT "anomalies_found_in_run_id_anomaly_check_runs_id_fk" FOREIGN KEY ("found_in_run_id") REFERENCES "public"."anomaly_check_runs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "anomalies_user_pair_unique" ON "anomalies" USING btree ("user_id","type",least("entry_id", "related_entry_id"),greatest("entry_id", "related_entry_id")) WHERE "anomalies"."related_entry_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "anomalies_user_found_index" ON "anomalies" USING btree ("user_id","found_at");--> statement-breakpoint
CREATE UNIQUE INDEX "anomaly_check_runs_one_running" ON "anomaly_check_runs" USING btree ("user_id") WHERE "anomaly_check_runs"."status" = 'running';--> statement-breakpoint
CREATE UNIQUE INDEX "anomaly_check_runs_one_scheduled_per_day" ON "anomaly_check_runs" USING btree ("user_id","run_date") WHERE "anomaly_check_runs"."trigger" = 'scheduled';--> statement-breakpoint
CREATE INDEX "anomaly_check_runs_user_started_index" ON "anomaly_check_runs" USING btree ("user_id","started_at");
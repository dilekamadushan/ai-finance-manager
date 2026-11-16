-- Renames the check runs to anomaly detection runs in place, so every stored run and alert is kept.
ALTER TABLE "anomaly_check_runs" RENAME TO "anomaly_detection_runs";--> statement-breakpoint
ALTER TYPE "public"."check_run_status" RENAME TO "anomaly_detection_run_status";--> statement-breakpoint
ALTER TYPE "public"."check_run_trigger" RENAME TO "anomaly_detection_run_trigger";--> statement-breakpoint
ALTER INDEX "anomaly_check_runs_pkey" RENAME TO "anomaly_detection_runs_pkey";--> statement-breakpoint
ALTER INDEX "anomaly_check_runs_one_running" RENAME TO "anomaly_detection_runs_one_running";--> statement-breakpoint
ALTER INDEX "anomaly_check_runs_one_scheduled_per_day" RENAME TO "anomaly_detection_runs_one_scheduled_per_day";--> statement-breakpoint
ALTER INDEX "anomaly_check_runs_user_started_index" RENAME TO "anomaly_detection_runs_user_started_index";--> statement-breakpoint
ALTER TABLE "anomaly_detection_runs" RENAME CONSTRAINT "anomaly_check_runs_finished_at_matches_status" TO "anomaly_detection_runs_finished_at_matches_status";--> statement-breakpoint
ALTER TABLE "anomaly_detection_runs" RENAME CONSTRAINT "anomaly_check_runs_failure_matches_status" TO "anomaly_detection_runs_failure_matches_status";--> statement-breakpoint
ALTER TABLE "anomaly_detection_runs" RENAME CONSTRAINT "anomaly_check_runs_counts_when_finished" TO "anomaly_detection_runs_counts_when_finished";--> statement-breakpoint
ALTER TABLE "anomalies" RENAME CONSTRAINT "anomalies_found_in_run_id_anomaly_check_runs_id_fk" TO "anomalies_found_in_run_id_anomaly_detection_runs_id_fk";

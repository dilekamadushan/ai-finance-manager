import { pgEnum } from "drizzle-orm/pg-core";

export const anomalyDetectionRunStatus = pgEnum("anomaly_detection_run_status", ["running", "finished", "failed"]);

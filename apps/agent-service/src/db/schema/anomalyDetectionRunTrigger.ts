import { pgEnum } from "drizzle-orm/pg-core";

/** What started an anomaly detection: the nightly schedule or the user's "Check now". */
export const anomalyDetectionRunTrigger = pgEnum("anomaly_detection_run_trigger", ["scheduled", "manual"]);

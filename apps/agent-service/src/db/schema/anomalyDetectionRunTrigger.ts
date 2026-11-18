import { pgEnum } from "drizzle-orm/pg-core";

/** What started an anomaly detection: the nightly schedule, the user's "Check now", or entries just posted. */
export const anomalyDetectionRunTrigger = pgEnum("anomaly_detection_run_trigger", ["scheduled", "manual", "posted"]);

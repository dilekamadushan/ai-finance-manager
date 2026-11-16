import { ANOMALY_SEVERITIES } from "@spiich/shared";
import { pgEnum } from "drizzle-orm/pg-core";

export const anomalySeverity = pgEnum("anomaly_severity", ANOMALY_SEVERITIES);

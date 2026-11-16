import { ANOMALY_STATUSES } from "@spiich/shared";
import { pgEnum } from "drizzle-orm/pg-core";

export const anomalyStatus = pgEnum("anomaly_status", ANOMALY_STATUSES);

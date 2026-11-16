import { ANOMALY_TYPES } from "@spiich/shared";
import { pgEnum } from "drizzle-orm/pg-core";

export const anomalyType = pgEnum("anomaly_type", ANOMALY_TYPES);

import { addDays } from "@spiich/shared";
import { ANOMALY_DETECTION_PERIOD_DAYS } from "../constants.ts";
import type { AnomalyDetectionPeriod } from "../../../services/types.ts";

/** The last ANOMALY_DETECTION_PERIOD_DAYS days, today included. */
export const buildAnomalyDetectionPeriod = (today: string): AnomalyDetectionPeriod => ({
  from: addDays(today, 1 - ANOMALY_DETECTION_PERIOD_DAYS),
  to: today,
});

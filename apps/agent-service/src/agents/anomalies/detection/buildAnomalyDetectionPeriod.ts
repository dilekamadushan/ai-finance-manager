import { ISO_DATE_LENGTH } from "../../shared/constants.ts";
import { ANOMALY_DETECTION_PERIOD_DAYS, DAY_MS } from "../constants.ts";
import type { AnomalyDetectionPeriod } from "../../../services/types.ts";

/** The last ANOMALY_DETECTION_PERIOD_DAYS days, today included. */
export const buildAnomalyDetectionPeriod = (today: string): AnomalyDetectionPeriod => ({
  from: new Date(Date.parse(today) - (ANOMALY_DETECTION_PERIOD_DAYS - 1) * DAY_MS)
    .toISOString()
    .slice(0, ISO_DATE_LENGTH),
  to: today,
});

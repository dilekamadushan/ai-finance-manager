import type { AnomalyDetectionStart } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALY_DETECTION_AFTER_POSTING_PATH } from "../constants.ts";

/** Sent after a post, not awaited: the post already worked, and a missed check is covered by the next one. */
export const scheduleAnomalyDetectionAfterPosting = () =>
  requestJson<AnomalyDetectionStart>(ANOMALY_DETECTION_AFTER_POSTING_PATH, { method: "POST" }).catch(() => null);

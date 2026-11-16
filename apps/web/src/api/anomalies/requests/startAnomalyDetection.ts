import type { AnomalyDetectionStart } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALY_DETECTION_RUNS_PATH } from "../constants.ts";

export const startAnomalyDetection = () =>
  requestJson<AnomalyDetectionStart>(ANOMALY_DETECTION_RUNS_PATH, { method: "POST" });

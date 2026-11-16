import type { AnomalyDetectionStatus } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALY_DETECTION_RUNS_PATH } from "../constants.ts";

export const fetchAnomalyDetectionStatus = () =>
  requestJson<AnomalyDetectionStatus>(`${ANOMALY_DETECTION_RUNS_PATH}/current`);

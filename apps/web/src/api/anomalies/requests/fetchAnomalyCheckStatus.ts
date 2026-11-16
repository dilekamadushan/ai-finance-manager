import type { AnomalyCheckStatus } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALY_CHECKS_PATH } from "../constants.ts";

export const fetchAnomalyCheckStatus = () => requestJson<AnomalyCheckStatus>(`${ANOMALY_CHECKS_PATH}/current`);

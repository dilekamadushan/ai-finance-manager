import type { AnomalyCheckStart } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALY_CHECKS_PATH } from "../constants.ts";

export const startAnomalyCheck = () => requestJson<AnomalyCheckStart>(ANOMALY_CHECKS_PATH, { method: "POST" });

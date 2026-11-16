import type { AnomalyList, AnomalyStatusFilter } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALIES_PATH } from "../constants.ts";

export const fetchAnomalies = (status: AnomalyStatusFilter) =>
  requestJson<AnomalyList>(`${ANOMALIES_PATH}?${new URLSearchParams({ status })}`);

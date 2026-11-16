import type { DismissedAnomaly } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ANOMALIES_PATH } from "../constants.ts";
import type { DismissAnomalyOptions } from "../types.ts";

/** Dismissing twice leaves it dismissed, so a retry needs no Idempotency-Key. */
export const dismissAnomaly = ({ anomalyId, note }: DismissAnomalyOptions) =>
  requestJson<DismissedAnomaly>(`${ANOMALIES_PATH}/${anomalyId}/dismiss`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(note ? { note } : {}),
  });

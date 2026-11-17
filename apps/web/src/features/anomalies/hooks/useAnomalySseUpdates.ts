import { openAnomalySse } from "@/api/anomalies/index.ts";
import { useSseUpdates } from "@/hooks/useSseUpdates.ts";
import { ANOMALY_SSE_UPDATE_KEYS } from "../constants.ts";

/** New alerts, dismissals and runs starting or ending show without a reload: the bell, the card and the Alerts page. */
export const useAnomalySseUpdates = () =>
  useSseUpdates({ openSse: openAnomalySse, queryKeys: ANOMALY_SSE_UPDATE_KEYS });

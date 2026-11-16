import { streamAnomalyChanges } from "@/api/anomalies/index.ts";
import { useLiveUpdates } from "@/hooks/useLiveUpdates.ts";
import { ANOMALY_LIVE_UPDATE_KEYS } from "../constants.ts";

/** New alerts, dismissals and runs starting or ending show without a reload: the bell, the card and the Alerts page. */
export const useAnomalyLiveUpdates = () =>
  useLiveUpdates({ streamChanges: streamAnomalyChanges, queryKeys: ANOMALY_LIVE_UPDATE_KEYS });

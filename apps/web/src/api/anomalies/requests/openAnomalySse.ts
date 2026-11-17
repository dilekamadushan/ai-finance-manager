import { openSseConnection } from "../../http/openSseConnection.ts";
import type { SseListener } from "../../http/types.ts";
import { ANOMALY_SSE_PATH } from "../constants.ts";

export const openAnomalySse = (listener: SseListener) => openSseConnection({ path: ANOMALY_SSE_PATH, ...listener });

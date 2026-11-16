import { openEventStream } from "../../http/openEventStream.ts";
import type { EventStreamListener } from "../../http/types.ts";
import { ANOMALY_EVENTS_PATH } from "../constants.ts";

export const streamAnomalyChanges = (listener: EventStreamListener) =>
  openEventStream({ path: ANOMALY_EVENTS_PATH, ...listener });

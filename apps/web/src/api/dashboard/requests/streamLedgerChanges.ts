import { openEventStream } from "../../http/openEventStream.ts";
import type { EventStreamListener } from "../../http/types.ts";
import { DASHBOARD_EVENTS_PATH } from "../constants.ts";

export const streamLedgerChanges = (listener: EventStreamListener) =>
  openEventStream({ path: DASHBOARD_EVENTS_PATH, ...listener });

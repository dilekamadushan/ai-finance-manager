import { openSseConnection } from "../../http/openSseConnection.ts";
import type { SseListener } from "../../http/types.ts";
import { LEDGER_SSE_PATH } from "../constants.ts";

export const openLedgerSse = (listener: SseListener) => openSseConnection({ path: LEDGER_SSE_PATH, ...listener });

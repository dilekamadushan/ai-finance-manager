import { streamLedgerChanges } from "@/api/dashboard/index.ts";
import { LEDGER_CHANGE_KEYS } from "@/api/entries/index.ts";
import { useLiveUpdates } from "@/hooks/useLiveUpdates.ts";

/** An entry saved anywhere (another tab, an AI draft) refreshes the dashboard while it is open. */
export const useLedgerLiveUpdates = () =>
  useLiveUpdates({ streamChanges: streamLedgerChanges, queryKeys: LEDGER_CHANGE_KEYS });

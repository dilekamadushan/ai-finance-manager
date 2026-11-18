import { useMutation } from "@tanstack/react-query";
import { scheduleAnomalyDetectionAfterPosting } from "../../anomalies/requests/scheduleAnomalyDetectionAfterPosting.ts";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { createEntry } from "../requests/createEntry.ts";

export const useCreateEntryMutation = () =>
  useMutation({
    mutationFn: createEntry,
    meta: { invalidates: LEDGER_CHANGE_KEYS },
    // A draft changes no balances, so only a posted entry is worth checking.
    onSuccess: (_entry, { post }) => {
      if (post) void scheduleAnomalyDetectionAfterPosting();
    },
  });

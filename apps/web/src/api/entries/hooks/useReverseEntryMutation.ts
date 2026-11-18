import { useMutation } from "@tanstack/react-query";
import { scheduleAnomalyDetectionAfterPosting } from "../../anomalies/requests/scheduleAnomalyDetectionAfterPosting.ts";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { reverseEntry } from "../requests/reverseEntry.ts";

export const useReverseEntryMutation = () =>
  useMutation({
    mutationFn: reverseEntry,
    meta: { invalidates: LEDGER_CHANGE_KEYS },
    onSuccess: () => void scheduleAnomalyDetectionAfterPosting(),
  });

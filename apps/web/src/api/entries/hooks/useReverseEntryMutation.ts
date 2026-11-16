import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { reverseEntry } from "../requests/reverseEntry.ts";

export const useReverseEntryMutation = () =>
  useMutation({ mutationFn: reverseEntry, meta: { invalidates: LEDGER_CHANGE_KEYS } });

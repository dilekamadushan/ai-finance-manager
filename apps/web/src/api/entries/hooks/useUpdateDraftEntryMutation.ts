import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { updateDraftEntry } from "../requests/updateDraftEntry.ts";

export const useUpdateDraftEntryMutation = () =>
  useMutation({ mutationFn: updateDraftEntry, meta: { invalidates: LEDGER_CHANGE_KEYS } });

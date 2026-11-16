import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { createEntry } from "../requests/createEntry.ts";

export const useCreateEntryMutation = () =>
  useMutation({ mutationFn: createEntry, meta: { invalidates: LEDGER_CHANGE_KEYS } });

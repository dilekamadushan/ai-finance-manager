import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../ledgerChangeKeys.ts";
import { postEntry } from "../requests/postEntry.ts";

export const usePostEntryMutation = () =>
  useMutation({ mutationFn: postEntry, meta: { invalidates: LEDGER_CHANGE_KEYS } });

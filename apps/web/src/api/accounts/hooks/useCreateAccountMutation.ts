import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../../entries/ledgerChangeKeys.ts";
import { createAccount } from "../requests/createAccount.ts";

/** Account names and the tree show in entries, reports and the dashboard too. */
export const useCreateAccountMutation = () =>
  useMutation({ mutationFn: createAccount, meta: { invalidates: LEDGER_CHANGE_KEYS } });

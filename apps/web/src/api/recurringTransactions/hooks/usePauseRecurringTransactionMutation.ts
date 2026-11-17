import { useMutation } from "@tanstack/react-query";
import { RECURRING_TRANSACTION_CHANGE_KEYS } from "../recurringTransactionChangeKeys.ts";
import { pauseRecurringTransaction } from "../requests/pauseRecurringTransaction.ts";

export const usePauseRecurringTransactionMutation = () =>
  useMutation({ mutationFn: pauseRecurringTransaction, meta: { invalidates: RECURRING_TRANSACTION_CHANGE_KEYS } });

import { useMutation } from "@tanstack/react-query";
import { RECURRING_TRANSACTION_CHANGE_KEYS } from "../recurringTransactionChangeKeys.ts";
import { replaceRecurringTransaction } from "../requests/replaceRecurringTransaction.ts";

export const useReplaceRecurringTransactionMutation = () =>
  useMutation({ mutationFn: replaceRecurringTransaction, meta: { invalidates: RECURRING_TRANSACTION_CHANGE_KEYS } });

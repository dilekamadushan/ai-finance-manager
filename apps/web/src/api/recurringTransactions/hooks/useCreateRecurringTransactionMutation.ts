import { useMutation } from "@tanstack/react-query";
import { RECURRING_TRANSACTION_CHANGE_KEYS } from "../recurringTransactionChangeKeys.ts";
import { createRecurringTransaction } from "../requests/createRecurringTransaction.ts";

export const useCreateRecurringTransactionMutation = () =>
  useMutation({ mutationFn: createRecurringTransaction, meta: { invalidates: RECURRING_TRANSACTION_CHANGE_KEYS } });

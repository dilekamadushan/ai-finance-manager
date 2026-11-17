import { useMutation } from "@tanstack/react-query";
import { RECURRING_TRANSACTION_CHANGE_KEYS } from "../recurringTransactionChangeKeys.ts";
import { resumeRecurringTransaction } from "../requests/resumeRecurringTransaction.ts";

export const useResumeRecurringTransactionMutation = () =>
  useMutation({ mutationFn: resumeRecurringTransaction, meta: { invalidates: RECURRING_TRANSACTION_CHANGE_KEYS } });

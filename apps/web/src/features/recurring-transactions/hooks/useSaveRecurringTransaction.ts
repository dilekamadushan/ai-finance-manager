import { toast } from "sonner";
import {
  useCreateRecurringTransactionMutation,
  useReplaceRecurringTransactionMutation,
} from "@/api/recurringTransactions/index.ts";
import { ApiError } from "@/api/http/ApiError.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import type { RecurringFormValues, SaveRecurringOptions } from "../types.ts";
import { buildRecurringRequest } from "../utils/buildRecurringRequest.ts";

/** Adds the recurring transaction or replaces it (from today on); API field errors land on the matching fields. */
export const useSaveRecurringTransaction = ({ recurringTransaction, setError, onSaved }: SaveRecurringOptions) => {
  const createRecurringTransactionMutation = useCreateRecurringTransactionMutation();
  const replaceRecurringTransactionMutation = useReplaceRecurringTransactionMutation();

  const callbacks = {
    onSuccess: () => {
      toast.success(recurringTransaction ? "Recurring transaction saved" : "Recurring transaction added");
      onSaved();
    },
    onError: (error: Error) => {
      const fieldErrors = error instanceof ApiError ? error.fieldErrors : [];

      fieldErrors.forEach(({ field, message }) =>
        setError((field === "startDate" ? "date" : field) as keyof RecurringFormValues, { message })
      );

      toast.error(getErrorMessage(error));
    },
  };

  return {
    isSaving: createRecurringTransactionMutation.isPending || replaceRecurringTransactionMutation.isPending,
    saveRecurringTransaction: (values: RecurringFormValues) => {
      const request = buildRecurringRequest(values);
      const idempotencyKey = crypto.randomUUID();

      if (!recurringTransaction) {
        createRecurringTransactionMutation.mutate({ request, idempotencyKey }, callbacks);

        return;
      }

      replaceRecurringTransactionMutation.mutate(
        { recurringTransactionId: recurringTransaction.id, request, idempotencyKey },
        callbacks
      );
    },
  };
};

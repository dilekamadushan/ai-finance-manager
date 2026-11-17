import { toast } from "sonner";
import { useCreateAccountMutation, useUpdateAccountMutation } from "@/api/accounts/index.ts";
import { ApiError } from "@/api/http/ApiError.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import type { AccountFormValues, SaveAccountOptions } from "../types.ts";
import { buildAccountChanges } from "../utils/buildAccountChanges.ts";

/** Adds the account or sends only what changed; API field errors land on the matching form fields. */
export const useSaveAccount = ({ account, setError, onSaved }: SaveAccountOptions) => {
  const createAccountMutation = useCreateAccountMutation();
  const updateAccountMutation = useUpdateAccountMutation();

  const callbacks = {
    onSuccess: () => {
      toast.success(account ? "Account saved" : "Account added");
      onSaved();
    },
    onError: (error: Error) => {
      const fieldErrors = error instanceof ApiError ? error.fieldErrors : [];

      fieldErrors.forEach(({ field, message }) => setError(field as keyof AccountFormValues, { message }));
      toast.error(getErrorMessage(error));
    },
  };

  return {
    isSaving: createAccountMutation.isPending || updateAccountMutation.isPending,
    saveAccount: (values: AccountFormValues) => {
      const idempotencyKey = crypto.randomUUID();

      if (!account) {
        createAccountMutation.mutate(
          { request: { ...values, parentId: values.parentId || null }, idempotencyKey },
          callbacks
        );

        return;
      }

      updateAccountMutation.mutate(
        { accountId: account.id, request: buildAccountChanges(account, values), idempotencyKey },
        callbacks
      );
    },
  };
};

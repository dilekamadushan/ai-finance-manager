import type { JournalEntry } from "@spiich/shared";
import { toast } from "sonner";
import { ApiError } from "@/api/http/ApiError.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { findFormField } from "./findFormField.ts";
import type { SaveCallbacksOptions } from "../types.ts";

/** What happens after saving, the same for a new entry and for posting the AI's draft. */
export const buildSaveCallbacks = ({
  shouldPost,
  openEntry,
  clearConversationAndDraft,
  setError,
}: SaveCallbacksOptions) => ({
  onSuccess: (entry: JournalEntry) => {
    toast.success(`${shouldPost ? "Posted" : "Saved draft"} ${entry.number}`, {
      action: { label: "View", onClick: () => openEntry(entry.id) },
    });

    clearConversationAndDraft();
  },
  onError: (error: Error) => {
    const fieldErrors = error instanceof ApiError ? error.fieldErrors : [];

    fieldErrors.forEach(({ field, message }) => {
      const formField = findFormField(field);

      if (formField) setError(formField, { message });
    });

    toast.error(getErrorMessage(error));
  },
});

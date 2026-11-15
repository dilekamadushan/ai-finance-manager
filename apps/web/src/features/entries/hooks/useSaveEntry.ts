import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useCreateEntryMutation } from "@/api/entries/hooks/useCreateEntryMutation.ts";
import { usePostEntryMutation } from "@/api/entries/hooks/usePostEntryMutation.ts";
import { buildEntryRequest } from "../utils/buildEntryRequest.ts";
import { buildSaveCallbacks } from "../utils/buildSaveCallbacks.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { SaveEntryOptions } from "../types.ts";

/** Saves the form as a draft or posts it; an unchanged AI draft is posted itself instead of creating a second entry. */
export const useSaveEntry = ({ handleSubmit, isDirty, setError }: SaveEntryOptions) => {
  const navigate = useNavigate();
  const clearConversationAndDraft = useEntryDraftStore((state) => state.clearConversationAndDraft);
  const aiDraftEntry = useEntryDraftStore((state) => state.aiDraftEntry);
  const createEntryMutation = useCreateEntryMutation();
  const postEntryMutation = usePostEntryMutation();

  const saveEntry = useCallback(
    (shouldPost: boolean) =>
      handleSubmit((values) => {
        const saveCallbacks = buildSaveCallbacks({
          shouldPost,
          openEntry: (entryId) => void navigate(`/transactions?selected=${entryId}`),
          clearConversationAndDraft,
          setError,
        });

        if (aiDraftEntry && !isDirty) {
          if (shouldPost) {
            postEntryMutation.mutate({ entryId: aiDraftEntry.id, idempotencyKey: crypto.randomUUID() }, saveCallbacks);
          } else {
            saveCallbacks.onSuccess(aiDraftEntry);
          }

          return;
        }

        createEntryMutation.mutate(
          { request: buildEntryRequest(values), post: shouldPost, idempotencyKey: crypto.randomUUID() },
          saveCallbacks
        );
      }),
    [
      handleSubmit,
      createEntryMutation,
      postEntryMutation,
      aiDraftEntry,
      isDirty,
      navigate,
      clearConversationAndDraft,
      setError,
    ]
  );

  return { saveEntry, isSaving: createEntryMutation.isPending || postEntryMutation.isPending };
};

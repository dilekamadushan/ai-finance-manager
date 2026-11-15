import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useCreateEntryMutation } from "@/api/entries/hooks/useCreateEntryMutation.ts";
import { usePostEntryMutation } from "@/api/entries/hooks/usePostEntryMutation.ts";
import { useUpdateDraftEntryMutation } from "@/api/entries/hooks/useUpdateDraftEntryMutation.ts";
import { buildEntryRequest } from "../utils/buildEntryRequest.ts";
import { buildSaveCallbacks } from "../utils/buildSaveCallbacks.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { SaveEntryOptions } from "../types.ts";

/**
 * Saves the form as a draft or posts it. The AI's draft is already saved, so it is never saved a second time: unchanged
 * it is posted as it is; edited, it is updated in place (same number) and then posted if asked.
 */
export const useSaveEntry = ({ handleSubmit, isDirty, setError }: SaveEntryOptions) => {
  const navigate = useNavigate();
  const clearConversationAndDraft = useEntryDraftStore((state) => state.clearConversationAndDraft);
  const aiDraftEntry = useEntryDraftStore((state) => state.aiDraftEntry);
  const createEntryMutation = useCreateEntryMutation();
  const postEntryMutation = usePostEntryMutation();
  const updateDraftEntryMutation = useUpdateDraftEntryMutation();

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

        if (aiDraftEntry) {
          const postIdempotencyKey = crypto.randomUUID();

          updateDraftEntryMutation.mutate(
            { entryId: aiDraftEntry.id, request: buildEntryRequest(values), idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: (updatedDraft) => {
                if (shouldPost) {
                  postEntryMutation.mutate(
                    { entryId: updatedDraft.id, idempotencyKey: postIdempotencyKey },
                    saveCallbacks
                  );
                } else {
                  saveCallbacks.onSuccess(updatedDraft);
                }
              },
              onError: saveCallbacks.onError,
            }
          );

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
      updateDraftEntryMutation,
      aiDraftEntry,
      isDirty,
      navigate,
      clearConversationAndDraft,
      setError,
    ]
  );

  const isSaving = createEntryMutation.isPending || postEntryMutation.isPending || updateDraftEntryMutation.isPending;
  const savedDraftNumber = aiDraftEntry && !isDirty ? aiDraftEntry.number : null;

  return { saveEntry, isSaving, savedDraftNumber };
};

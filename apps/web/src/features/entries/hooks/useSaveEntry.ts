import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useRecordAccountCorrectionMutation } from "@/api/agent/index.ts";
import { useCreateEntryMutation } from "@/api/entries/hooks/useCreateEntryMutation.ts";
import { usePostEntryMutation } from "@/api/entries/hooks/usePostEntryMutation.ts";
import { useUpdateDraftEntryMutation } from "@/api/entries/hooks/useUpdateDraftEntryMutation.ts";
import { buildAccountCorrection } from "../utils/buildAccountCorrection.ts";
import { buildEntryRequest } from "../utils/buildEntryRequest.ts";
import { buildSaveCallbacks } from "../utils/buildSaveCallbacks.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { SaveEntryOptions } from "../types.ts";

/**
 * Saves the form as a draft or posts it. The AI's draft is already saved, so it is never saved a second time: unchanged
 * it is posted as it is; edited, it is updated in place (same number) and then posted if asked. Posting it with other
 * accounts tells the AI, so it learns the user's choice.
 */
export const useSaveEntry = ({ handleSubmit, accounts, isDirty, setError }: SaveEntryOptions) => {
  const navigate = useNavigate();
  const clearConversationAndDraft = useEntryDraftStore((state) => state.clearConversationAndDraft);
  const aiDraftEntry = useEntryDraftStore((state) => state.aiDraftEntry);
  const conversationId = useEntryDraftStore((state) => state.conversationId);
  const createEntryMutation = useCreateEntryMutation();
  const postEntryMutation = usePostEntryMutation();
  const updateDraftEntryMutation = useUpdateDraftEntryMutation();
  const recordAccountCorrectionMutation = useRecordAccountCorrectionMutation();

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
          const accountCorrection = buildAccountCorrection({ aiDraftEntry, values, accounts });

          updateDraftEntryMutation.mutate(
            { entryId: aiDraftEntry.id, request: buildEntryRequest(values), idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: (updatedDraft) => {
                if (shouldPost) {
                  postEntryMutation.mutate(
                    { entryId: updatedDraft.id, idempotencyKey: postIdempotencyKey },
                    {
                      ...saveCallbacks,
                      onSuccess: (postedEntry) => {
                        saveCallbacks.onSuccess(postedEntry);

                        // Not awaited: posting is done, and a lost correction only means the AI learns nothing.
                        if (accountCorrection && conversationId) {
                          recordAccountCorrectionMutation.mutate({ conversationId, correction: accountCorrection });
                        }
                      },
                    }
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
      recordAccountCorrectionMutation,
      aiDraftEntry,
      conversationId,
      accounts,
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

import { useCallback, useState } from "react";
import type { FeedbackRating } from "@spiich/shared";
import { useSaveMessageFeedbackMutation } from "@/api/agent/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import type { MessageFeedbackOptions } from "../types.ts";

/** 👍 saves at once; 👎 saves at once and then asks what was wrong, which is optional and saved with the 👎. */
export const useMessageFeedback = ({ conversationId, messageId, savedRating }: MessageFeedbackOptions) => {
  const saveFeedbackMutation = useSaveMessageFeedbackMutation();

  const [rating, setRating] = useState(savedRating);
  const [isAskingWhy, setIsAskingWhy] = useState(false);
  const [isThanked, setIsThanked] = useState(false);

  const saveRating = useCallback(
    (newRating: FeedbackRating, comment: string | null) =>
      saveFeedbackMutation.mutate(
        { conversationId, messageId, feedback: { rating: newRating, comment } },
        {
          onSuccess: () => {
            setRating(newRating);
            setIsAskingWhy(newRating === "down" && comment === null);
            setIsThanked(newRating === "up" || comment !== null);
          },
        }
      ),
    [saveFeedbackMutation, conversationId, messageId]
  );

  const rate = useCallback((newRating: FeedbackRating) => saveRating(newRating, null), [saveRating]);

  const sendComment = useCallback((comment: string) => saveRating("down", comment), [saveRating]);

  const finishWithoutComment = useCallback(() => {
    setIsAskingWhy(false);
    setIsThanked(true);
  }, []);

  const errorMessage = saveFeedbackMutation.error ? getErrorMessage(saveFeedbackMutation.error) : null;

  return {
    rating,
    isAskingWhy,
    isThanked,
    isSaving: saveFeedbackMutation.isPending,
    errorMessage,
    rate,
    sendComment,
    finishWithoutComment,
  };
};

import { FeedbackButtons } from "@/components/common/feedback/FeedbackButtons.tsx";
import { FeedbackCommentForm } from "@/components/common/feedback/FeedbackCommentForm.tsx";
import { useMessageFeedback } from "../hooks/useMessageFeedback.ts";
import type { MessageFeedbackProps } from "../types.ts";

/** 👍 / 👎 under a finished AI reply, saved on that reply; after a 👎 it asks what was wrong. */
export const MessageFeedback = (props: MessageFeedbackProps) => {
  const { rating, isAskingWhy, isThanked, isSaving, errorMessage, rate, sendComment, finishWithoutComment } =
    useMessageFeedback(props);

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-2">
      <FeedbackButtons
        rating={rating}
        isSaving={isSaving}
        isThanked={isThanked}
        errorMessage={errorMessage}
        onRate={rate}
      />
      {isAskingWhy ? (
        <FeedbackCommentForm isSaving={isSaving} onSend={sendComment} onSkip={finishWithoutComment} />
      ) : null}
    </div>
  );
};

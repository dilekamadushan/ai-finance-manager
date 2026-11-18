import { useState } from "react";
import { FEEDBACK_COMMENT_MAX_LENGTH } from "@spiich/shared";
import { Button } from "@/components/primitives/Button.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { FeedbackCommentFormProps } from "../types.ts";

/** After a 👎: what was wrong, in the user's words; optional, so Skip is always there. */
export const FeedbackCommentForm = ({ isSaving, onSend, onSkip }: FeedbackCommentFormProps) => {
  const [comment, setComment] = useState("");

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSend(comment.trim());
      }}
    >
      <label htmlFor="feedback-comment" className="text-xs text-text-muted">
        What was wrong? (optional)
      </label>
      <textarea
        id="feedback-comment"
        rows={2}
        maxLength={FEEDBACK_COMMENT_MAX_LENGTH}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        className={mergeClassNames(fieldClassName, "min-h-16 py-2")}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isSaving || !comment.trim()}>
          Send feedback
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
          Skip
        </Button>
      </div>
    </form>
  );
};

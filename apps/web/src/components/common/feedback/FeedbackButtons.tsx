import { ThumbsDown, ThumbsUp } from "lucide-react";
import { FEEDBACK_RATINGS } from "@spiich/shared";
import { Button } from "@/components/primitives/Button.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { FEEDBACK_BUTTON_LABELS } from "../constants.ts";
import type { FeedbackButtonsProps } from "../types.ts";

const FEEDBACK_ICONS = { up: ThumbsUp, down: ThumbsDown };

/** 👍 / 👎 for anything the user can rate; the chosen one stays pressed, and choosing the other replaces it. */
export const FeedbackButtons = ({ rating, isSaving, isThanked, errorMessage, onRate }: FeedbackButtonsProps) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center gap-1">
      {FEEDBACK_RATINGS.map((buttonRating) => {
        const FeedbackIcon = FEEDBACK_ICONS[buttonRating];

        return (
          <Button
            key={buttonRating}
            type="button"
            variant="ghost"
            size="sm"
            aria-label={FEEDBACK_BUTTON_LABELS[buttonRating]}
            title={FEEDBACK_BUTTON_LABELS[buttonRating]}
            aria-pressed={rating === buttonRating}
            disabled={isSaving}
            className={mergeClassNames("px-2", rating === buttonRating && "text-accent-text")}
            onClick={() => onRate(buttonRating)}
          >
            <FeedbackIcon aria-hidden="true" className="size-4" />
          </Button>
        );
      })}
      {isThanked ? <span className="text-xs text-text-muted">Thanks for the feedback.</span> : null}
    </div>
    {errorMessage ? (
      <p role="alert" className="text-xs text-danger">
        {errorMessage}
      </p>
    ) : null}
  </div>
);

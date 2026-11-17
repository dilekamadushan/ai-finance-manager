import type { MessageFeedback } from "@spiich/shared";
import type { MessageFeedbackRow } from "../repositories/types.ts";

export const mapMessageFeedback = (feedbackRow: MessageFeedbackRow): MessageFeedback => ({
  messageId: feedbackRow.messageId,
  rating: feedbackRow.rating,
  comment: feedbackRow.comment,
});

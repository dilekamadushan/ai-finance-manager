import { z } from "zod";
import { FEEDBACK_COMMENT_MAX_LENGTH, FEEDBACK_RATINGS } from "../constants.ts";

/** 👍 or 👎 on one AI reply, with what was wrong when the user says so; rating again replaces it. */
export const messageFeedbackRequestSchema = z.object({
  rating: z.enum(FEEDBACK_RATINGS),
  comment: z.string().trim().max(FEEDBACK_COMMENT_MAX_LENGTH).nullable().default(null),
});

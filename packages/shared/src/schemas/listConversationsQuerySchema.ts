import { z } from "zod";
import { CONVERSATION_TYPES } from "../constants.ts";

/** `GET /agent/conversations?type=chat`: without a type, every conversation of the user. */
export const listConversationsQuerySchema = z.object({ type: z.enum(CONVERSATION_TYPES).optional() });

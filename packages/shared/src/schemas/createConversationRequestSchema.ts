import { z } from "zod";
import { CONVERSATION_TYPES } from "../constants.ts";

export const createConversationRequestSchema = z.object({ type: z.enum(CONVERSATION_TYPES).default("entry") });

import { z } from "zod";
import { CONVERSATION_KINDS } from "../constants.ts";

export const createConversationRequestSchema = z.object({ kind: z.enum(CONVERSATION_KINDS).default("entry") });

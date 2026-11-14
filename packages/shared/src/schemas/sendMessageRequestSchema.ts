import { z } from "zod";
import { AGENT_MESSAGE_MAX_LENGTH } from "../constants.ts";

export const sendMessageRequestSchema = z.object({
  text: z.string().trim().min(1, { error: "Write a message" }).max(AGENT_MESSAGE_MAX_LENGTH),
});

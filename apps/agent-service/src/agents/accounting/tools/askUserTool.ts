import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { ASK_USER_TOOL, MAX_QUESTION_OPTIONS } from "./constants.ts";

/** Asks the user something and ends the turn (see shouldStopAfterTurnEndingTool); their answer is the next message. */
export const askUserTool = createTool({
  id: ASK_USER_TOOL,
  description:
    "Ask the user ONE short question when something needed for the entry is missing or ambiguous (amount, " +
    "date, which account paid or received the money). Offer up to 5 short answer options when there are " +
    "obvious choices, e.g. account names. After calling this tool, stop: wait for the user's answer.",
  inputSchema: z.object({
    question: z.string().min(1).describe("The question, in one sentence"),
    options: z.array(z.string().min(1)).max(MAX_QUESTION_OPTIONS).default([]).describe("Suggested answers"),
  }),
  execute: async () => ({ asked: true }),
});

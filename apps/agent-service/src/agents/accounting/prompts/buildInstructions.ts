import type { InstructionsContext } from "../types.ts";
import { buildChatInstructions } from "./buildChatInstructions.ts";
import { buildEntryInstructions } from "./buildEntryInstructions.ts";

/** The agent's standing instructions for the conversation's type; today's date resolves relative dates. */
export const buildInstructions = ({ today, conversationType }: InstructionsContext) => {
  if (conversationType === "chat") return buildChatInstructions(today);

  return buildEntryInstructions(today);
};

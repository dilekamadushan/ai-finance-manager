import { TURN_ENDING_TOOLS } from "../tools/constants.ts";
import type { StopConditionInput, ToolCallPart } from "../types.ts";

const isTurnEndingCall = (part: unknown) =>
  (part as ToolCallPart | null)?.type === "tool-call" && TURN_ENDING_TOOLS.includes((part as ToolCallPart).toolName);

/** Ends the turn right after ask_user or suggest_accounts, so the agent waits for the user instead of going on. */
export const shouldStopAfterTurnEndingTool = ({ steps }: StopConditionInput) =>
  steps.at(-1)?.content?.some(isTurnEndingCall) ?? false;

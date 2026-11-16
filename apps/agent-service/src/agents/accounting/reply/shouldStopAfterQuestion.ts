import { ASK_USER_TOOL } from "../tools/constants.ts";
import type { StopConditionInput, ToolCallPart } from "../types.ts";

const isAskUserCall = (part: unknown) =>
  (part as ToolCallPart | null)?.type === "tool-call" && (part as ToolCallPart).toolName === ASK_USER_TOOL;

/** Ends the turn right after ask_user, so the agent waits for the answer instead of guessing on. */
export const shouldStopAfterQuestion = ({ steps }: StopConditionInput) =>
  steps.at(-1)?.content?.some(isAskUserCall) ?? false;

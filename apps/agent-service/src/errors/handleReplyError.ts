import type { AgentStreamEvent } from "@spiich/shared";
import { getCorrelationId } from "@spiich/logger";
import { classifyReplyError } from "./classifyReplyError.ts";
import { REPLY_FAILURE_MESSAGES } from "./constants.ts";
import type { ReplyErrorContext } from "./types.ts";

export const handleReplyError = (error: unknown, { logger, conversationId }: ReplyErrorContext): AgentStreamEvent => {
  const failure = classifyReplyError(error);

  if (failure === "aborted") logger.info({ conversationId }, "agent reply stopped: client went away");
  else logger.error({ err: error, conversationId, failure }, "agent reply failed");

  return { type: "error", message: REPLY_FAILURE_MESSAGES[failure], correlationId: getCorrelationId() };
};

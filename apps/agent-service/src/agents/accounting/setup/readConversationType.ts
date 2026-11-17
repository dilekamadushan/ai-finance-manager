import type { RequestContext } from "@mastra/core/request-context";
import type { ConversationType } from "@spiich/shared";
import { REQUEST_CONTEXT_KEYS } from "../../shared/tools/constants.ts";

/** The route puts the conversation's type on the request context; the prompt and tools follow it. */
export const readConversationType = (requestContext: RequestContext): ConversationType => {
  const conversationType = requestContext.get(REQUEST_CONTEXT_KEYS.conversationType);

  if (conversationType === "chat" || conversationType === "suggestion") return conversationType;

  return "entry";
};

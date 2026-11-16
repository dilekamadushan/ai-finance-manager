import { RequestContext } from "@mastra/core/request-context";
import { REQUEST_CONTEXT_KEYS } from "../../shared/tools/constants.ts";
import type { CheckIdentity } from "../types.ts";

/** The finder's tool calls act as the user being checked, under the check's correlation id. */
export const buildCheckRequestContext = ({ authorization, correlationId }: CheckIdentity) => {
  const requestContext = new RequestContext();

  requestContext.set(REQUEST_CONTEXT_KEYS.authorization, authorization);
  requestContext.set(REQUEST_CONTEXT_KEYS.correlationId, correlationId);

  return requestContext;
};

import { RequestContext } from "@mastra/core/request-context";
import { REQUEST_CONTEXT_KEYS } from "../../shared/tools/constants.ts";
import type { AnomalyDetectionIdentity } from "../types.ts";

/** The finder's tool calls act as the user being checked, under the check's correlation id. */
export const buildAnomalyDetectionRequestContext = ({ authorization, correlationId }: AnomalyDetectionIdentity) => {
  const requestContext = new RequestContext();

  requestContext.set(REQUEST_CONTEXT_KEYS.authorization, authorization);
  requestContext.set(REQUEST_CONTEXT_KEYS.correlationId, correlationId);

  return requestContext;
};

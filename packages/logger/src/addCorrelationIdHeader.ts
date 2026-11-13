import { CORRELATION_ID_HEADER } from "./constants.ts";
import { getCorrelationId } from "./getCorrelationId.ts";

/** Headers for an outgoing call, carrying the current correlation id so the trace continues downstream. */
export const addCorrelationIdHeader = (headers: Record<string, string> = {}) => {
  const correlationId = getCorrelationId();

  if (!correlationId) return headers;

  return { ...headers, [CORRELATION_ID_HEADER]: correlationId };
};

export const AGENT_PREFIX = "/agent";
export const HEALTH_PATH = "/agent/health";

export const JSON_BODY_LIMIT = "20kb";

/** One proxy (the gateway) sits in front of the service; trust it for the client IP used by rate limits. */
export const TRUSTED_PROXY_HOPS = 1;

/** Above the agent's own reply timeout, so a slow reply ends with the agent's message, not a generic 503. */
export const REQUEST_TIME_LIMIT_MARGIN_MS = 5000;

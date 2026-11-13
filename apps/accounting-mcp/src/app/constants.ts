export const MCP_PATH = "/mcp";
export const HEALTH_PATH = "/health";

export const JSON_BODY_LIMIT = "100kb";

/** One proxy (the gateway) sits in front of the service; trust it for the client IP used by rate limits. */
export const TRUSTED_PROXY_HOPS = 1;

/** Just above the accounting-api call timeout, so a slow tool call fails there with a clear message first. */
export const REQUEST_TIME_LIMIT_MS = 36_000;

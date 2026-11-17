export const API_PREFIX = "/api";
export const HEALTH_PATH = "/api/health";

/** Service-to-service routes; the gateway only forwards /api, so these are reachable on the internal network only. */
export const INTERNAL_PREFIX = "/internal";

export const JSON_BODY_LIMIT = "100kb";

/** One proxy (the gateway) sits in front of the API; trust it for the client IP used by rate limits. */
export const TRUSTED_PROXY_HOPS = 1;

/** A request gets this long to answer; the 30 s database statement limit sits just under it. */
export const REQUEST_TIME_LIMIT_MS = 32_000;

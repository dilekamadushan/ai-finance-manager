export const TEST_DATABASE_URL =
  process.env.AGENT_TEST_DATABASE_URL ?? "postgres://agent_service:agent_service@localhost:5433/agent_test";

/** These tests never run an anomaly check, so its accounting-api calls go nowhere. */
export const UNUSED_ACCOUNTING_API_URL = "http://127.0.0.1:9";

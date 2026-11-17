export const TEST_DATABASE_URL =
  process.env.AGENT_TEST_DATABASE_URL ?? "postgres://agent_service:agent_service@localhost:5433/agent_test";

/** These tests never run an anomaly detection, so its accounting-api calls go nowhere. */
/** The scripted verifier's default answer: everything in the reply is backed. */
export const ALL_CLAIMS_BACKED = '{"unsupportedClaims":[]}';

export const UNUSED_ACCOUNTING_API_URL = "http://127.0.0.1:9";

/** Tests that don't check live updates get a change source that never fires. */
export const SILENT_CHANGE_SOURCE = { subscribe: () => undefined, unsubscribe: () => undefined };

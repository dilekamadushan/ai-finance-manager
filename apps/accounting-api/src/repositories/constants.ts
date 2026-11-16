export const IDEMPOTENCY_KEY_TTL = "24 hours";

/** Postgres channel for "this user's entries changed"; the dashboard's event stream listens on it. */
export const LEDGER_CHANGES_CHANNEL = "ledger_changes";

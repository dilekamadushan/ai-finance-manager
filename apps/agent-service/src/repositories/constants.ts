/** The newest alerts a list returns; older ones are long resolved or dismissed. */
export const ANOMALY_LIST_LIMIT = 200;

/** Postgres channel for "this user's alerts or checks changed"; the alerts event stream listens on it. */
export const ANOMALY_CHANGES_CHANNEL = "anomaly_changes";

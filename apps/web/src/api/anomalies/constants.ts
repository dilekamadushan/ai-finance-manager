/** Alerts live in agent-service, which finds them with the AI and keeps them in its own database. */
export const ANOMALIES_PATH = "/agent/anomalies";

export const ANOMALY_DETECTION_RUNS_PATH = `${ANOMALIES_PATH}/detection-runs`;

/** Stays open: a notice each time the user's alerts or detection runs change. */
export const ANOMALY_EVENTS_PATH = `${ANOMALIES_PATH}/events`;

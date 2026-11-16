/** Alerts live in agent-service, which finds them with the AI and keeps them in its own database. */
export const ANOMALIES_PATH = "/agent/anomalies";

export const ANOMALY_CHECKS_PATH = `${ANOMALIES_PATH}/checks`;

/** How often a running check is asked about; a check takes about a minute. */
export const CHECK_POLL_INTERVAL_MS = 3000;

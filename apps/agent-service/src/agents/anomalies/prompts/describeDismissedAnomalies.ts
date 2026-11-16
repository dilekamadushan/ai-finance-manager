import type { Anomaly } from "@spiich/shared";

const describeDismissedAnomaly = (anomaly: Anomaly) => {
  const note = anomaly.dismissNote ? ` (${anomaly.dismissNote})` : "";

  return `- ${anomaly.entry.number}: ${anomaly.title}${note}`;
};

/** Alerts the user said are not anomalies, one per line with their note, so the agents don't raise them again. */
export const describeDismissedAnomalies = (dismissedAnomalies: Anomaly[]) => {
  if (dismissedAnomalies.length === 0) return "None.";

  return dismissedAnomalies.map(describeDismissedAnomaly).join("\n");
};

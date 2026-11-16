import { anomalyQueries } from "@/api/anomalies/index.ts";
import type { AnomalySeverity, AnomalyStatusFilter, AnomalyType } from "@spiich/shared";

export const ANOMALY_TYPE_LABELS: Record<AnomalyType, string> = {
  duplicate: "Possible duplicate",
  unusual_amount: "Unusual amount",
  unusual_pattern: "Unusual pattern",
};

/** Orange is kept for AI and alerts; a high alert is the strongest. */
export const SEVERITY_STYLES: Record<AnomalySeverity, { label: string; className: string }> = {
  high: { label: "High", className: "bg-accent text-accent-fg" },
  medium: { label: "Medium", className: "bg-accent-soft text-accent-text" },
  low: { label: "Low", className: "bg-surface-muted text-text-muted" },
};

export const ALERTS_SKELETON_ROWS = [
  ["h-5 w-16", "h-5 w-64"],
  ["h-5 w-16", "h-5 w-56"],
] as const;

export const TRANSACTIONS_PATH = "/transactions";

export const ALERTS_PATH = "/alerts";

/** How many alerts the dashboard card shows; the Alerts page has them all. */
export const SUMMARY_ALERT_COUNT = 3;

/** The bell shows "9+" past this. */
export const MAX_BELL_COUNT = 9;

export const STATUS_FILTER_LABELS: Record<AnomalyStatusFilter, string> = {
  open: "Open",
  dismissed: "Dismissed",
  all: "All",
};

export const SELECTED_SEARCH_PARAM = "selected";

export const STATUS_SEARCH_PARAM = "status";

/** Alerts and the detection status refresh when agent-service says they changed. */
export const ANOMALY_LIVE_UPDATE_KEYS = [anomalyQueries.all()];

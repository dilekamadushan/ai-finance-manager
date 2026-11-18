import type { Anomaly, AnomalySeverity, AnomalyStatusFilter } from "@spiich/shared";

export type SeverityBadgeProps = { severity: AnomalySeverity };

/** `isInitiallyOpen` opens the alert a link pointed at (e.g. from the dashboard). */
export type AnomalyItemProps = { anomaly: Anomaly; isInitiallyOpen: boolean };

export type AnomalyDetailProps = { anomaly: Anomaly };

export type DismissAnomalyFormProps = { anomalyId: string; onCancel: () => void };

export type CheckNowButtonProps = { isChecking: boolean; onCheck: () => void };

export type StatusFilterProps = { status: AnomalyStatusFilter; onChange: (status: AnomalyStatusFilter) => void };

/** `lastCheckFailed`: the latest check stopped with an error, so its results are missing. */
export type LastCheckedProps = { lastCheckedAt: string | null; lastCheckFailed: boolean; isChecking: boolean };

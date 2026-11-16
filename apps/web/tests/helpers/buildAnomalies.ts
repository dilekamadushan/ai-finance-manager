import type { Anomaly, AnomalyList } from "@spiich/shared";

const GROCERIES = {
  id: "entry-1225",
  number: "JE-1225",
  date: "2026-11-12",
  description: "ICA groceries",
  total: "412.5000",
};

export const buildAnomaly = (overrides: Partial<Anomaly> = {}): Anomaly => ({
  id: "6a1f0c2b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
  type: "duplicate",
  severity: "high",
  title: "Groceries recorded twice",
  reason: "The same purchase of 412.50 was entered twice on Nov 12.",
  figuresChecked: true,
  status: "open",
  dismissNote: null,
  foundAt: "2026-11-16T02:00:00.000Z",
  entry: GROCERIES,
  relatedEntry: { ...GROCERIES, id: "entry-1224", number: "JE-1224" },
  ...overrides,
});

export const buildAnomalyList = (items: Anomaly[] = [buildAnomaly()]): AnomalyList => ({
  items,
  lastCheckedAt: "2026-11-16T02:00:00.000Z",
});

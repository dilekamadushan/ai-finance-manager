import { randomUUID } from "node:crypto";
import type { ConfirmedAnomaly } from "../../../../src/mappers/types.ts";

export const buildDetectedEntry = (number: number) => ({
  id: randomUUID(),
  number: `JE-${number}`,
  date: "2026-11-12",
  description: "ICA groceries",
  total: "412.5000",
});

/** An alert as the judge confirms it; tests override what they check. */
export const buildConfirmedAnomaly = (overrides: Partial<ConfirmedAnomaly>): ConfirmedAnomaly => ({
  type: "unusual_amount",
  severity: "medium",
  title: "Groceries ten times the usual",
  reason: "4,125.00 against a usual 412.50.",
  figuresChecked: true,
  entry: buildDetectedEntry(1300),
  relatedEntry: null,
  ...overrides,
});

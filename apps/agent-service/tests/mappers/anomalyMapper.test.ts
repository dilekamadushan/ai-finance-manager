import { describe, expect, it } from "vitest";
import { buildNewAnomalyRow } from "../../src/mappers/anomalyMapper.ts";
import type { ConfirmedAnomaly } from "../../src/mappers/types.ts";

const EARLIER = { id: "entry-1224", number: "JE-1224", date: "2026-11-12", description: "ICA", total: "412.5000" };
const LATER = { id: "entry-1225", number: "JE-1225", date: "2026-11-12", description: "ICA", total: "412.5000" };

const buildConfirmed = (overrides: Partial<ConfirmedAnomaly>): ConfirmedAnomaly => ({
  type: "duplicate",
  severity: "high",
  title: "Groceries recorded twice",
  reason: "The same purchase twice on Nov 12.",
  figuresChecked: true,
  entry: LATER,
  relatedEntry: EARLIER,
  ...overrides,
});

describe("buildNewAnomalyRow", () => {
  it("stores a duplicate the same way whichever copy was named first: the later entry is the flagged one", () => {
    const namedLaterFirst = buildNewAnomalyRow("user-1", "run-1", buildConfirmed({}));
    const namedEarlierFirst = buildNewAnomalyRow(
      "user-1",
      "run-1",
      buildConfirmed({ entry: EARLIER, relatedEntry: LATER })
    );

    expect(namedEarlierFirst).toEqual(namedLaterFirst);

    expect(namedLaterFirst).toMatchObject({
      entryNumber: "JE-1225",
      relatedEntryNumber: "JE-1224",
      foundInRunId: "run-1",
    });
  });

  it("leaves the related snapshot empty when the alert names one entry", () => {
    const row = buildNewAnomalyRow("user-1", "run-1", buildConfirmed({ type: "unusual_amount", relatedEntry: null }));

    expect(row).toMatchObject({ relatedEntryId: null, relatedEntryNumber: null, relatedEntryTotal: null });
  });
});

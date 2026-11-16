import { describe, expect, it } from "vitest";
import { MAX_ANOMALY_FINDINGS } from "@spiich/shared";
import { verifyAnomalies } from "../../../../src/agents/anomalies/verify/verifyAnomalies.ts";
import type { ProposedFinding } from "../../../../src/agents/anomalies/types.ts";

const PERIOD_ENTRIES = {
  items: [
    { id: "entry-1224", number: "JE-1224" },
    { id: "entry-1225", number: "JE-1225" },
  ],
};

const buildFinding = (overrides: Partial<ProposedFinding>): ProposedFinding => ({
  entryNumber: "JE-1225",
  relatedEntryNumber: "JE-1224",
  type: "duplicate",
  severity: "high",
  title: "Groceries recorded twice",
  reason: "The same purchase twice on Nov 12, about 1.5 times the weekly spend.",
  ...overrides,
});

describe("verifyAnomalies", () => {
  it("keeps a finding whose entries it was shown, resolving their numbers to ids", () => {
    const { verifiedFindings, droppedFindings } = verifyAnomalies([buildFinding({})], [PERIOD_ENTRIES]);

    expect(droppedFindings).toEqual([]);

    expect(verifiedFindings).toEqual([
      expect.objectContaining({ entryNumber: "JE-1225", entryId: "entry-1225", relatedEntryId: "entry-1224" }),
    ]);
  });

  it("drops an entry it never saw and a duplicate without its other copy", () => {
    const { verifiedFindings, droppedFindings } = verifyAnomalies(
      [buildFinding({ entryNumber: "JE-9999" }), buildFinding({ relatedEntryNumber: undefined })],
      [PERIOD_ENTRIES]
    );

    expect(verifiedFindings).toEqual([]);

    expect(droppedFindings).toEqual([
      { entryNumber: "JE-9999", problem: "entry not seen in the tool results" },
      { entryNumber: "JE-1225", problem: "duplicate without its other copy" },
    ]);
  });

  it("keeps one finding per entry and type, and at most the most a check may raise", () => {
    const repeated = verifyAnomalies([buildFinding({}), buildFinding({ title: "Again" })], [PERIOD_ENTRIES]);
    const many = verifyAnomalies(
      Array.from({ length: MAX_ANOMALY_FINDINGS + 2 }, (_unused, index) =>
        buildFinding({ entryNumber: `JE-${2000 + index}`, relatedEntryNumber: undefined, type: "unusual_amount" })
      ),
      [
        {
          items: Array.from({ length: MAX_ANOMALY_FINDINGS + 2 }, (_unused, index) => ({
            id: `id-${index}`,
            number: `JE-${2000 + index}`,
          })),
        },
      ]
    );

    expect(repeated.verifiedFindings).toHaveLength(1);
    expect(many.verifiedFindings).toHaveLength(MAX_ANOMALY_FINDINGS);
  });
});

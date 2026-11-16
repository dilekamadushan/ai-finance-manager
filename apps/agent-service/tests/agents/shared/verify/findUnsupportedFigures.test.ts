import { describe, expect, it } from "vitest";
import { findUnsupportedFigures } from "../../../../src/agents/shared/verify/findUnsupportedFigures.ts";

const EVIDENCE = [
  "pay rent 12000 SEK",
  "2026-11-13",
  JSON.stringify({ number: "JE-1060", total: "12000.0000", lines: [{ code: "5010" }, { code: "1930" }] }),
];

describe("findUnsupportedFigures", () => {
  it("accepts figures from the message, today's date and tool results, however they are written", () => {
    const answer =
      "Drafted JE-1060 on 2026-11-13: 5010 Office rent / 1930 Business account, **12,000.00 SEK** (12000 kr).";

    expect(findUnsupportedFigures(answer, EVIDENCE)).toEqual([]);
  });

  it("returns figures that appear nowhere in the evidence", () => {
    expect(findUnsupportedFigures("Drafted 12,500.00 SEK, like JE-1042.", EVIDENCE)).toEqual(["12,500.00", "1042"]);
  });

  it("ignores small numbers like counts and line numbers", () => {
    expect(findUnsupportedFigures("I checked 3 entries and both 2 lines balance.", EVIDENCE)).toEqual([]);
  });

  it("never reads a number out of a word with letters, or across two words", () => {
    expect(findUnsupportedFigures("Q4 2026 vs Q3 2026, week 45 2026, H1 and 5G.", EVIDENCE)).toEqual([]);
  });

  it("checks percentages and negative changes by their digits", () => {
    const calculation = JSON.stringify({ operation: "percentChange", values: ["247017", "149865"], result: "-39.33" });

    expect(findUnsupportedFigures("Down **39.33%** (-97,152 SEK).", [calculation])).toEqual(["97,152"]);
  });

  it("reads values that JSON separates with commas, like entry numbers in a list", () => {
    expect(findUnsupportedFigures("JE-1001 and JE-1002", [JSON.stringify({ numbers: [1001, 1002] })])).toEqual([]);
  });
});

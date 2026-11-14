import { describe, expect, it } from "vitest";
import { findUnsupportedFigures } from "../../../src/agent/verify/findUnsupportedFigures.ts";

const EVIDENCE = [
  "pay rent 12000 SEK",
  "2026-11-13",
  JSON.stringify({ number: "JE-1060", total: "12000.0000", lines: [{ code: "5010" }, { code: "1930" }] }),
];

describe("findUnsupportedFigures", () => {
  it("accepts figures from the message, today's date and tool results, however they are written", () => {
    const answer =
      "Drafted JE-1060 on 2026-11-13: 5010 Office rent / 1930 Business account, 12,000.00 SEK (12 000 kr).";

    expect(findUnsupportedFigures(answer, EVIDENCE)).toEqual([]);
  });

  it("returns figures that appear nowhere in the evidence", () => {
    expect(findUnsupportedFigures("Drafted 12,500.00 SEK, like JE-1042.", EVIDENCE)).toEqual(["12,500.00", "1042"]);
  });

  it("ignores small numbers like counts and line numbers", () => {
    expect(findUnsupportedFigures("I checked 3 entries and both 2 lines balance.", EVIDENCE)).toEqual([]);
  });
});

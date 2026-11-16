import { describe, expect, it } from "vitest";
import { buildCheckPeriod } from "../../../../src/agents/anomalies/check/buildCheckPeriod.ts";

describe("buildCheckPeriod", () => {
  it("covers the last 30 days, today included", () => {
    expect(buildCheckPeriod("2026-11-16")).toEqual({ from: "2026-10-18", to: "2026-11-16" });
  });
});

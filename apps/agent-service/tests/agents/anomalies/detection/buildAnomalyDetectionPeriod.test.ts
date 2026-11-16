import { describe, expect, it } from "vitest";
import { buildAnomalyDetectionPeriod } from "../../../../src/agents/anomalies/detection/buildAnomalyDetectionPeriod.ts";

describe("buildAnomalyDetectionPeriod", () => {
  it("covers the last 30 days, today included", () => {
    expect(buildAnomalyDetectionPeriod("2026-11-16")).toEqual({ from: "2026-10-18", to: "2026-11-16" });
  });
});

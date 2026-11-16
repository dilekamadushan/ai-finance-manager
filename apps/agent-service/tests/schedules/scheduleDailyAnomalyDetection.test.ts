import { describe, expect, it } from "vitest";
import { getMillisecondsUntilHour } from "../../src/schedules/scheduleDailyAnomalyDetection.ts";

const HOUR_MS = 3_600_000;

describe("getMillisecondsUntilHour", () => {
  it("waits for today's hour, or tomorrow's once it has passed or is now", () => {
    expect(getMillisecondsUntilHour(new Date("2026-11-16T01:00:00Z"), 2)).toBe(HOUR_MS);
    expect(getMillisecondsUntilHour(new Date("2026-11-16T02:00:00Z"), 2)).toBe(24 * HOUR_MS);
    expect(getMillisecondsUntilHour(new Date("2026-11-16T03:00:00Z"), 2)).toBe(23 * HOUR_MS);
  });
});

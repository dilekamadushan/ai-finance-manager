import { describe, expect, it } from "vitest";
import { getFirstRunFrom, getRunAfter } from "../../src/services/recurringTransactionRunsService.ts";

describe("recurring run dates", () => {
  it("moves a weekly run on by seven days", () => {
    expect(getRunAfter({ frequency: "weekly", startDate: "2026-12-28", endDate: null }, "2026-12-28")).toBe(
      "2027-01-04"
    );
  });

  it("keeps the start date's day of the month, using the last day of a shorter month", () => {
    const monthly = { frequency: "monthly" as const, startDate: "2026-01-31", endDate: null };

    expect(getRunAfter(monthly, "2026-01-31")).toBe("2026-02-28");
    expect(getRunAfter(monthly, "2026-02-28")).toBe("2026-03-31");
  });

  it("runs a 29 February start on the 28th in other years and on the 29th in leap years", () => {
    const yearly = { frequency: "yearly" as const, startDate: "2028-02-29", endDate: null };

    expect(getRunAfter(yearly, "2028-02-29")).toBe("2029-02-28");
    expect(getFirstRunFrom(yearly, "2032-01-01")).toBe("2032-02-29");
  });

  it("finds the first run on or after a date, counting from the start", () => {
    expect(getFirstRunFrom({ frequency: "weekly", startDate: "2026-11-02", endDate: null }, "2026-11-17")).toBe(
      "2026-11-23"
    );

    expect(getFirstRunFrom({ frequency: "monthly", startDate: "2026-12-01", endDate: null }, "2026-11-17")).toBe(
      "2026-12-01"
    );
  });

  it("has no run past the end date", () => {
    const schedule = { frequency: "monthly" as const, startDate: "2026-01-15", endDate: "2026-02-20" };

    expect(getRunAfter(schedule, "2026-02-15")).toBeNull();
    expect(getFirstRunFrom(schedule, "2026-03-01")).toBeNull();
  });
});

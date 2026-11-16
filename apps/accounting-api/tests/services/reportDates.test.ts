import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  getMonthEnd,
  getMonthStart,
  getSameDayInMonth,
  getYearStart,
} from "../../src/services/reportDates.ts";

describe("reportDates", () => {
  it("finds the start of the month and of the year", () => {
    expect(getMonthStart("2026-11-16")).toBe("2026-11-01");
    expect(getYearStart("2026-11-16")).toBe("2026-01-01");
  });

  it("moves by whole months across a year end", () => {
    expect(addMonths("2026-01-01", -1)).toBe("2025-12-01");
    expect(addMonths("2025-08-01", 5)).toBe("2026-01-01");
  });

  it("moves by days across a month end", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
  });

  it("knows how long each month is, leap years included", () => {
    expect(getMonthEnd("2026-02-01")).toBe("2026-02-28");
    expect(getMonthEnd("2028-02-01")).toBe("2028-02-29");
    expect(getMonthEnd("2026-12-01")).toBe("2026-12-31");
  });

  it("compares with the same day last month, or that month's last day when it is shorter", () => {
    expect(getSameDayInMonth("2026-10-01", "2026-11-16")).toBe("2026-10-16");
    expect(getSameDayInMonth("2026-02-01", "2026-03-31")).toBe("2026-02-28");
    expect(getSameDayInMonth("2026-11-01", "2026-12-31")).toBe("2026-11-30");
  });
});

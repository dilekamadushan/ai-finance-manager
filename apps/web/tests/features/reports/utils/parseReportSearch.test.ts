import { describe, expect, it } from "vitest";
import { parseReportSearchParams } from "@/features/reports/utils/parseReportSearchParams";

describe("parseReportSearch", () => {
  it("keeps a period that runs forwards", () => {
    const search = parseReportSearchParams(new URLSearchParams("from=2026-10-01&to=2026-10-31"));

    expect(search).toMatchObject({ from: "2026-10-01", to: "2026-10-31" });
  });

  it("moves a To before From to From, so the period never runs backwards", () => {
    const search = parseReportSearchParams(new URLSearchParams("from=2026-11-12&to=2026-10-31"));

    expect(search).toMatchObject({ from: "2026-11-12", to: "2026-11-12" });
  });
});

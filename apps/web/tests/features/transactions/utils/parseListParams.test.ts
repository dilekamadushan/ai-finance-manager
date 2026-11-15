import { describe, expect, it } from "vitest";
import { parseListParams } from "@/features/transactions/utils/parseListParams.ts";

describe("parseListParams", () => {
  it("reads search, status and page from the URL", () => {
    expect(parseListParams(new URLSearchParams("search=rent&status=draft&page=3"))).toEqual({
      search: "rent",
      status: "draft",
      page: 3,
      pageSize: 10,
    });
  });

  it("falls back to defaults for hand-edited values", () => {
    expect(parseListParams(new URLSearchParams("status=flagged&page=-2"))).toMatchObject({ status: "all", page: 1 });
    expect(parseListParams(new URLSearchParams("page=abc"))).toMatchObject({ page: 1 });
  });
});

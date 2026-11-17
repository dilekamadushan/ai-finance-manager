import { describe, expect, it } from "vitest";
import { buildAccountResponse } from "../../src/mappers/accountMapper.ts";

describe("buildAccountResponse", () => {
  it("turns archivedAt into an archived flag, and says whether entries use it", () => {
    const row = { id: "a", code: "1930", name: "Bank", type: "asset" as const, parentId: null, currency: "SEK" };

    expect(buildAccountResponse({ ...row, archivedAt: null })).toEqual({
      ...row,
      archived: false,

      hasEntries: false,
    });

    expect(buildAccountResponse({ ...row, archivedAt: new Date() })).toMatchObject({ archived: true });
  });
});

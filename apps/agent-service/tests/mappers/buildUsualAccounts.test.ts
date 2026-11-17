import { describe, expect, it } from "vitest";
import { buildUsualAccounts } from "../../src/mappers/buildUsualAccounts.ts";

describe("buildUsualAccounts", () => {
  it("writes the accounts the way an accountant reads them, in the order they were posted", () => {
    expect(
      buildUsualAccounts([
        { side: "debit", account: "6550 Contractors" },
        { side: "credit", account: "1930 Business account" },
      ])
    ).toBe("Dr 6550 Contractors / Cr 1930 Business account");
  });
});

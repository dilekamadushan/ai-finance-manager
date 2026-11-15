import { describe, expect, it } from "vitest";
import { assertAccountFound, assertCurrencyFound, assertValidParent } from "../../src/validators/accountValidator.ts";

const ACCOUNT = { accountId: "account-1930", code: "1930", name: "Bank", type: "asset" as const };
const PARENT = { id: "account-1900", type: "asset" as const, archivedAt: null };

describe("assertAccountFound", () => {
  it("returns the account, and answers 404 when none was found (missing or someone else's)", () => {
    expect(assertAccountFound(ACCOUNT)).toBe(ACCOUNT);

    expect(() => assertAccountFound(null)).toThrow(
      expect.objectContaining({ status: 404, message: "Account not found" })
    );
  });
});

describe("assertValidParent", () => {
  it("accepts an active parent of the same type", () => {
    expect(() => assertValidParent(PARENT, { type: "asset" })).not.toThrow();
  });

  it("refuses a missing, archived or different-type parent on the parentId field", () => {
    const parentIdError = expect.objectContaining({
      status: 422,
      fieldErrors: [expect.objectContaining({ field: "parentId" })],
    });

    expect(() => assertValidParent(null, { type: "asset" })).toThrow(parentIdError);
    expect(() => assertValidParent({ ...PARENT, archivedAt: new Date() }, { type: "asset" })).toThrow(parentIdError);
    expect(() => assertValidParent(PARENT, { type: "expense" })).toThrow(parentIdError);
  });
});

describe("assertCurrencyFound", () => {
  it("returns the currency, and refuses an unknown one on the currency field", () => {
    const sek = { id: "currency-sek", code: "SEK" };

    expect(assertCurrencyFound(sek)).toBe(sek);

    expect(() => assertCurrencyFound(null)).toThrow(
      expect.objectContaining({ status: 422, fieldErrors: [expect.objectContaining({ field: "currency" })] })
    );
  });
});

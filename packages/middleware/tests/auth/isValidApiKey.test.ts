import { describe, expect, it } from "vitest";
import { isValidApiKey } from "../../src/auth/isValidApiKey.ts";

const ACCOUNTING_API_KEY = "test-service-api-key-0123456789abcdef";

describe("isValidApiKey", () => {
  it("accepts only the exact key", () => {
    expect(isValidApiKey(ACCOUNTING_API_KEY, ACCOUNTING_API_KEY)).toBe(true);
    expect(isValidApiKey(`${ACCOUNTING_API_KEY}x`, ACCOUNTING_API_KEY)).toBe(false);
    expect(isValidApiKey(ACCOUNTING_API_KEY.toUpperCase(), ACCOUNTING_API_KEY)).toBe(false);
  });

  it("refuses a missing or empty key", () => {
    expect(isValidApiKey(undefined, ACCOUNTING_API_KEY)).toBe(false);
    expect(isValidApiKey("", ACCOUNTING_API_KEY)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { isValidServiceApiKey } from "../src/isValidServiceApiKey.ts";

const SERVICE_API_KEY = "test-service-api-key-0123456789abcdef";

describe("isValidServiceApiKey", () => {
  it("accepts only the exact key", () => {
    expect(isValidServiceApiKey(SERVICE_API_KEY, SERVICE_API_KEY)).toBe(true);
    expect(isValidServiceApiKey(`${SERVICE_API_KEY}x`, SERVICE_API_KEY)).toBe(false);
    expect(isValidServiceApiKey(SERVICE_API_KEY.toUpperCase(), SERVICE_API_KEY)).toBe(false);
  });

  it("refuses a missing or empty key", () => {
    expect(isValidServiceApiKey(undefined, SERVICE_API_KEY)).toBe(false);
    expect(isValidServiceApiKey("", SERVICE_API_KEY)).toBe(false);
  });
});

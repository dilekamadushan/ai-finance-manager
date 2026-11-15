import { describe, expect, it } from "vitest";
import { findFormField } from "@/features/entries/utils/findFormField.ts";

describe("findFormField", () => {
  it("maps top-level and line fields from the API to form fields", () => {
    expect(findFormField("description")).toBe("description");
    expect(findFormField("lines.1.accountId")).toBe("lines.1.accountId");
    expect(findFormField("lines.0.amount")).toBe("lines.0.debit");
  });

  it("returns null for fields the form doesn't show", () => {
    expect(findFormField("lines")).toBeNull();
    expect(findFormField("idempotency-key")).toBeNull();
  });
});

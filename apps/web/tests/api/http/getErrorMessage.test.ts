import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/http/ApiError.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";

describe("getErrorMessage", () => {
  it("adds the correlation id so support can find the request", () => {
    const error = new ApiError({ title: "Conflict", status: 409, detail: "Already posted", correlationId: "abc" });

    expect(getErrorMessage(error)).toBe("Already posted (reference abc)");
  });

  it("falls back to a generic message for unexpected errors", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("Something went wrong. Try again.");
  });
});

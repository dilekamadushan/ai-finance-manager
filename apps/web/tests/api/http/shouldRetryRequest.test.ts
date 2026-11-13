import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/http/ApiError.ts";
import { shouldRetryRequest } from "@/api/http/shouldRetryRequest.ts";

const buildError = (status: number) => new ApiError({ title: "Failed", status });

describe("shouldRetryRequest", () => {
  it("retries a network or server error once", () => {
    expect(shouldRetryRequest(0, buildError(0))).toBe(true);
    expect(shouldRetryRequest(0, buildError(503))).toBe(true);
    expect(shouldRetryRequest(1, buildError(503))).toBe(false);
  });

  it("never retries a client error", () => {
    expect(shouldRetryRequest(0, buildError(400))).toBe(false);
    expect(shouldRetryRequest(0, buildError(404))).toBe(false);
  });
});

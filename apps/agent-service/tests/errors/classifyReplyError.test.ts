import { describe, expect, it } from "vitest";
import { classifyReplyError } from "../../src/errors/classifyReplyError.ts";

const buildWrappedError = (cause: unknown) => Object.assign(new Error("Agent failed"), { cause });

describe("classifyReplyError", () => {
  it("finds the provider status through wrapped errors", () => {
    expect(classifyReplyError(buildWrappedError({ name: "AI_APICallError", statusCode: 429 }))).toBe("rate_limited");
    expect(classifyReplyError(buildWrappedError(buildWrappedError({ statusCode: 529 })))).toBe("overloaded");
    expect(classifyReplyError({ status: 503 })).toBe("overloaded");
  });

  it("recognizes a conversation that no longer fits the context window", () => {
    expect(
      classifyReplyError(buildWrappedError({ statusCode: 400, message: "prompt is too long: 210000 tokens" }))
    ).toBe("context_exceeded");
  });

  it("tells a timeout from the user leaving", () => {
    expect(classifyReplyError(new DOMException("timed out", "TimeoutError"))).toBe("timeout");
    expect(classifyReplyError(buildWrappedError(new DOMException("aborted", "AbortError")))).toBe("aborted");
  });

  it("falls back to unknown", () => {
    expect(classifyReplyError(new Error("something else"))).toBe("unknown");
    expect(classifyReplyError(undefined)).toBe("unknown");
  });
});

import { describe, expect, it } from "vitest";
import { parseTypeOfError } from "../../src/errors/parseTypeOfError.ts";
import { McpToolsUnavailableError } from "../../src/errors/McpToolsUnavailableError.ts";

const buildWrappedError = (cause: unknown) => Object.assign(new Error("Agent failed"), { cause });

describe("classifyReplyError", () => {
  it("finds the provider status through wrapped errors", () => {
    expect(parseTypeOfError(buildWrappedError({ name: "AI_APICallError", statusCode: 429 }))).toBe("rate_limited");
    expect(parseTypeOfError(buildWrappedError(buildWrappedError({ statusCode: 529 })))).toBe("overloaded");
    expect(parseTypeOfError({ status: 503 })).toBe("overloaded");
  });

  it("recognizes a conversation that no longer fits the context window", () => {
    expect(parseTypeOfError(buildWrappedError({ statusCode: 400, message: "prompt is too long: 210000 tokens" }))).toBe(
      "context_exceeded"
    );
  });

  it("tells a timeout from the user leaving", () => {
    expect(parseTypeOfError(new DOMException("timed out", "TimeoutError"))).toBe("timeout");
    expect(parseTypeOfError(buildWrappedError(new DOMException("aborted", "AbortError")))).toBe("aborted");
  });

  it("falls back to unknown", () => {
    expect(parseTypeOfError(new Error("something else"))).toBe("unknown");
    expect(parseTypeOfError(undefined)).toBe("unknown");
  });

  it("recognises accounting-mcp being down, also when Mastra wraps the error", () => {
    const wrapped = Object.assign(new Error("Agent failed"), { cause: new McpToolsUnavailableError("http://mcp/mcp") });

    expect(parseTypeOfError(wrapped)).toBe("tools_unavailable");
  });
});

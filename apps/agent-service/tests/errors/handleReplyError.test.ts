import { describe, expect, it } from "vitest";
import { handleReplyError } from "../../src/errors/handleReplyError.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";

describe("handleReplyError", () => {
  it("logs a model failure once as an error and returns a clear message for the user", () => {
    const { logger, lines } = createCapturingLogger();
    const overloaded = Object.assign(new Error("Agent failed"), { cause: { statusCode: 529 } });

    const event = handleReplyError(overloaded, { logger, conversationId: "c-1" });

    expect(event).toMatchObject({ type: "error", message: expect.stringContaining("busy") });
    expect(lines).toEqual([expect.objectContaining({ level: 50, failure: "overloaded", conversationId: "c-1" })]);
  });

  it("treats a closed page as a stop, not an error", () => {
    const { logger, lines } = createCapturingLogger();

    handleReplyError(new DOMException("aborted", "AbortError"), { logger, conversationId: "c-1" });

    expect(lines).toEqual([expect.objectContaining({ level: 30, msg: "agent reply stopped: client went away" })]);
  });
});

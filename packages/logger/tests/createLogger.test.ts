import { describe, expect, it } from "vitest";
import { pino } from "pino";
import { REDACTED_PATHS } from "../src/constants.ts";
import { getCorrelationId } from "../src/getCorrelationId.ts";
import { logContext } from "../src/logContext.ts";
import { runWithCorrelationId } from "../src/runWithCorrelationId.ts";
import { setLogUserId } from "../src/setLogUserId.ts";

describe("log context", () => {
  it("exposes the correlation id only inside the work it was attached to", () => {
    expect(getCorrelationId()).toBeNull();
    expect(runWithCorrelationId("trace-0001", () => getCorrelationId())).toBe("trace-0001");
    expect(getCorrelationId()).toBeNull();
  });
});

describe("redaction", () => {
  it("masks credentials and personal data", () => {
    const lines: string[] = [];
    const logger = pino(
      { redact: { paths: [...REDACTED_PATHS], censor: "[redacted]" } },
      { write: (line: string) => lines.push(line) }
    );

    logger.info({ user: { email: "anna@example.se" }, headers: { authorization: "Bearer secret" } }, "test");
    expect(lines[0]).not.toContain("anna@example.se");
    expect(lines[0]).not.toContain("Bearer secret");
  });
});

describe("user id in the log context", () => {
  it("is added once known and stays for the rest of the request", () => {
    const context = runWithCorrelationId("trace-0002", () => {
      setLogUserId("user-1");

      return logContext.getStore();
    });

    expect(context).toEqual({ correlationId: "trace-0002", userId: "user-1" });
  });
});

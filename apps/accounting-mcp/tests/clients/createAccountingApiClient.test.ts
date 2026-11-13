import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountingApiError } from "../../src/clients/AccountingApiError.ts";
import { createAccountingApiClient } from "../../src/clients/createAccountingApiClient.ts";
import { LOG_LEVEL } from "../helpers/constants.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";

const { logger, lines } = createCapturingLogger();
const apiClient = createAccountingApiClient({ baseUrl: "http://accounting-api:4000", timeoutMs: 35_000, logger });

const mockFetch = (outcome: Response | Error) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => (outcome instanceof Error ? Promise.reject(outcome) : outcome))
  );

const getThrownError = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error as AccountingApiError;
  }

  throw new Error("expected the call to fail");
};

afterEach(() => {
  vi.unstubAllGlobals();
  lines.length = 0;
});

describe("createAccountingApiClient failures: one log line each, where they happen", () => {
  it("reports a timeout with the limit, keeps the cause, and hides it from the message", async () => {
    const timeout = new DOMException("The operation was aborted due to timeout", "TimeoutError");

    mockFetch(timeout);

    const error = await getThrownError(apiClient.listAccounts());

    expect(error).toMatchObject({ status: 0, message: "The accounting service didn't answer within 35 seconds" });
    expect(error.cause).toBe(timeout);
    expect(error.isServiceFailure).toBe(true);

    expect(lines).toEqual([
      expect.objectContaining({
        level: LOG_LEVEL.warn,
        msg: "accounting-api unreachable",
        method: "GET",
        path: "/api/accounts",
        timeoutMs: 35_000,
      }),
    ]);
  });

  it("reports a refused connection without the raw network error", async () => {
    mockFetch(new TypeError("fetch failed"));

    const error = await getThrownError(apiClient.listAccounts());

    expect(error.message).toBe("The accounting service can't be reached right now");
    expect(error.message).not.toContain("fetch failed");
    expect(error.cause).toBeInstanceOf(TypeError);
    expect(lines).toHaveLength(1);
    expect(JSON.stringify(lines[0])).toContain("fetch failed");
  });

  it("treats an unreadable success body as a failure of the service", async () => {
    mockFetch(new Response("<html>oops</html>", { status: 200 }));

    const error = await getThrownError(apiClient.listAccounts());

    expect(error).toMatchObject({
      status: 502,
      message: "The accounting service sent an answer that couldn't be read",
    });

    expect(error.isServiceFailure).toBe(true);
  });

  it("passes on a 5xx as a service failure with its correlation id", async () => {
    mockFetch(Response.json({ title: "Something went wrong", status: 500, correlationId: "c-9" }, { status: 500 }));

    const error = await getThrownError(apiClient.listAccounts());

    expect(error).toMatchObject({ status: 500, message: "Something went wrong", correlationId: "c-9" });
    expect(error.isServiceFailure).toBe(true);
    expect(lines).toEqual([expect.objectContaining({ level: LOG_LEVEL.warn, status: 500, apiCorrelationId: "c-9" })]);
  });

  it("passes on a 4xx refusal with its field errors, not as a service failure", async () => {
    const problem = {
      title: "Invalid request",
      status: 400,
      detail: "Invalid request",
      errors: [{ field: "lines", message: "An entry needs at least two lines" }],
    };

    mockFetch(Response.json(problem, { status: 400 }));

    const error = await getThrownError(apiClient.listAccounts());

    expect(error).toMatchObject({ status: 400, message: "Invalid request", fieldErrors: problem.errors });
    expect(error.isServiceFailure).toBe(false);

    expect(lines).toEqual([
      expect.objectContaining({ level: LOG_LEVEL.info, msg: "accounting-api refused the request", status: 400 }),
    ]);
  });
});

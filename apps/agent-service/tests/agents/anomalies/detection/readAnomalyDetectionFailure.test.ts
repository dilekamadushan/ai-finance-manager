import { AccountingApiError } from "@spiich/accounting-client";
import { describe, expect, it } from "vitest";
import { readAnomalyDetectionFailure } from "../../../../src/agents/anomalies/detection/readAnomalyDetectionFailure.ts";
import { FinderSkippedToolsError } from "../../../../src/errors/FinderSkippedToolsError.ts";

describe("readAnomalyDetectionFailure", () => {
  it("gives a short reason a person can read, never the raw error", () => {
    const timeout = Object.assign(new Error("aborted"), { name: "TimeoutError" });
    const unreachable = new AccountingApiError({ status: 0, message: "can't be reached" });

    expect(readAnomalyDetectionFailure(timeout)).toBe("Took longer than the time limit");
    expect(readAnomalyDetectionFailure(unreachable)).toBe("Your records couldn't be read");
    expect(readAnomalyDetectionFailure(new FinderSkippedToolsError())).toBe("Didn't look at the records");
    expect(readAnomalyDetectionFailure(new TypeError("secret is undefined"))).toBe("Something went wrong");
  });
});

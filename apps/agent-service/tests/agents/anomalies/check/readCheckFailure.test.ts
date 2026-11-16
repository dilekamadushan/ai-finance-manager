import { AccountingApiError } from "@spiich/accounting-client";
import { describe, expect, it } from "vitest";
import { readCheckFailure } from "../../../../src/agents/anomalies/check/readCheckFailure.ts";
import { FinderSkippedToolsError } from "../../../../src/errors/FinderSkippedToolsError.ts";

describe("readCheckFailure", () => {
  it("gives a short reason a person can read, never the raw error", () => {
    const timeout = Object.assign(new Error("aborted"), { name: "TimeoutError" });
    const unreachable = new AccountingApiError({ status: 0, message: "can't be reached" });

    expect(readCheckFailure(timeout)).toBe("Took longer than the time limit");
    expect(readCheckFailure(unreachable)).toBe("Your records couldn't be read");
    expect(readCheckFailure(new FinderSkippedToolsError())).toBe("Didn't look at the records");
    expect(readCheckFailure(new TypeError("secret is undefined"))).toBe("Something went wrong");
  });
});

import { describe, expect, it } from "vitest";
import { AccountingApiError } from "../../src/clients/AccountingApiError.ts";
import { runTool } from "../../src/tools/runTool.ts";
import { LOG_LEVEL } from "../helpers/constants.ts";
import { createCapturingLogger } from "../helpers/createCapturingLogger.ts";
import { readToolText } from "../helpers/readToolText.ts";

const buildFailingWork = (error: unknown) => async () => Promise.reject(error);

describe("runTool", () => {
  it("turns an API error into a tool error without logging it again", async () => {
    const { logger, lines } = createCapturingLogger();
    const down = new AccountingApiError({ status: 0, message: "The accounting service can't be reached right now" });

    const result = await runTool({ toolName: "list_accounts", logger }, buildFailingWork(down));

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toBe("The accounting service can't be reached right now");
    expect(lines).toHaveLength(0);
  });

  it("logs a bug once as an error and keeps its details from the model", async () => {
    const { logger, lines } = createCapturingLogger();
    const bug = new TypeError("cannot read secret of undefined");

    const result = await runTool({ toolName: "get_transaction", logger }, buildFailingWork(bug));

    expect(readToolText(result)).not.toContain("secret");

    expect(lines).toEqual([
      expect.objectContaining({ level: LOG_LEVEL.error, msg: "tool call failed", toolName: "get_transaction" }),
    ]);
  });
});

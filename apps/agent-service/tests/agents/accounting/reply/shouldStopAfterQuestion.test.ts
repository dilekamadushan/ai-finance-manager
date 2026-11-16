import { describe, expect, it } from "vitest";
import { shouldStopAfterQuestion } from "../../../../src/agents/accounting/reply/shouldStopAfterQuestion.ts";

const buildStep = (...toolNames: string[]) => ({
  content: toolNames.map((toolName) => ({ type: "tool-call", toolName })),
});

describe("shouldStopAfterQuestion", () => {
  it("stops right after the agent asks the user", () => {
    expect(shouldStopAfterQuestion({ steps: [buildStep("list_accounts"), buildStep("ask_user")] })).toBe(true);
  });

  it("keeps going after other tools, and when an earlier step asked", () => {
    expect(shouldStopAfterQuestion({ steps: [buildStep("list_accounts")] })).toBe(false);
    expect(shouldStopAfterQuestion({ steps: [buildStep("ask_user"), buildStep("list_accounts")] })).toBe(false);
    expect(shouldStopAfterQuestion({ steps: [] })).toBe(false);
  });
});

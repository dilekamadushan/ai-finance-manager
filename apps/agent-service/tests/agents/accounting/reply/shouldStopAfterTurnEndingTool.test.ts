import { describe, expect, it } from "vitest";
import { shouldStopAfterTurnEndingTool } from "../../../../src/agents/accounting/reply/shouldStopAfterTurnEndingTool.ts";

const buildStep = (...toolNames: string[]) => ({
  content: toolNames.map((toolName) => ({ type: "tool-call", toolName })),
});

describe("shouldStopAfterTurnEndingTool", () => {
  it("stops right after the agent asks the user", () => {
    expect(shouldStopAfterTurnEndingTool({ steps: [buildStep("list_accounts"), buildStep("ask_user")] })).toBe(true);
  });

  it("stops right after the agent suggests accounts, so a suggestion is the whole reply", () => {
    expect(
      shouldStopAfterTurnEndingTool({ steps: [buildStep("search_transactions"), buildStep("suggest_accounts")] })
    ).toBe(true);
  });

  it("keeps going after other tools, and when an earlier step asked", () => {
    expect(shouldStopAfterTurnEndingTool({ steps: [buildStep("list_accounts")] })).toBe(false);
    expect(shouldStopAfterTurnEndingTool({ steps: [buildStep("ask_user"), buildStep("list_accounts")] })).toBe(false);
    expect(shouldStopAfterTurnEndingTool({ steps: [] })).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { buildFinderTask } from "../../../../src/agents/anomalies/prompts/buildFinderTask.ts";
import type { FinderTaskInput } from "../../../../src/agents/anomalies/types.ts";

const TASK_INPUT = {
  period: { from: "2026-10-18", to: "2026-11-16" },
  today: "2026-11-16",
  dismissedAnomalies: [{ entry: { number: "JE-1100" }, title: "Groceries twice", dismissNote: "two shops that day" }],
  periodRecords: {
    accounts: [{ id: "account-7690", code: "7690", name: "Office groceries", type: "expense" }],
    entries: [
      {
        number: "JE-1225",
        date: "2026-11-12",
        description: "ICA groceries",
        lines: [{ accountId: "account-7690", side: "debit", amount: "412.5000" }],
      },
    ],
  },
  userProfile: '{"accountNicknames":[{"nickname":"the card","account":"2890"}]}',
} as unknown as FinderTaskInput;

describe("buildFinderTask", () => {
  it("hands the finder the whole period, what the user dismissed and their own notes as their words", () => {
    const finderTask = buildFinderTask(TASK_INPUT);

    expect(finderTask).toContain("Check the entries dated 2026-10-18 to 2026-11-16");
    expect(finderTask).toContain("- 7690 Office groceries (expense)");
    expect(finderTask).toContain("- JE-1225 · 2026-11-12 · ICA groceries · debit 7690 412.5000");
    expect(finderTask).toContain("- JE-1100: Groceries twice (two shops that day)");
    expect(finderTask).toMatch(/their words, not checked facts\):\n\{"accountNicknames"/);
  });

  it("says so when there is nothing dismissed and no profile yet", () => {
    const finderTask = buildFinderTask({ ...TASK_INPUT, dismissedAnomalies: [], userProfile: null });

    expect(finderTask).toMatch(/not anomalies.*:\nNone\./s);
    expect(finderTask).toMatch(/checked facts\):\nNothing yet\.$/);
  });
});

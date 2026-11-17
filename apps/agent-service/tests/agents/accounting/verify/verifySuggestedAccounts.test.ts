import type { AgentStreamEvent } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { verifySuggestedAccounts } from "../../../../src/agents/accounting/verify/verifySuggestedAccounts.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";

const WARN_LEVEL = 40;

const RENT_LINE = { accountId: "acc-5010", side: "debit", reason: "same as JE-1006" } as const;
const BANK_LINE = { accountId: "acc-1930", side: "credit", reason: "same as JE-1006" } as const;
const INVENTED_LINE = { accountId: "acc-9999", side: "debit", reason: "looks right" } as const;

const EVIDENCE = ["Office rent for December", JSON.stringify({ accounts: [{ id: "acc-5010" }, { id: "acc-1930" }] })];

const runCheck = (event: AgentStreamEvent) => {
  const { logger, lines } = createCapturingLogger();
  const checkedEvent = verifySuggestedAccounts({ event, evidence: EVIDENCE, conversationId: "c-1", logger });

  return { checkedEvent, lines };
};

describe("verifySuggestedAccounts", () => {
  it("keeps a suggestion whose accounts all came back from a tool, and logs nothing", () => {
    const { checkedEvent, lines } = runCheck({ type: "suggestion", lines: [RENT_LINE, BANK_LINE] });

    expect(checkedEvent).toEqual({ type: "suggestion", lines: [RENT_LINE, BANK_LINE] });
    expect(lines).toEqual([]);
  });

  it("drops an account no tool returned, so the form never offers an invented account, and warns once", () => {
    const { checkedEvent, lines } = runCheck({ type: "suggestion", lines: [RENT_LINE, BANK_LINE, INVENTED_LINE] });

    expect(checkedEvent).toEqual({ type: "suggestion", lines: [RENT_LINE, BANK_LINE] });
    expect(lines).toEqual([expect.objectContaining({ level: WARN_LEVEL, droppedCount: 1, conversationId: "c-1" })]);
  });

  it("leaves every other event as it is", () => {
    const textEvent: AgentStreamEvent = { type: "text", delta: "acc-9999" };

    expect(runCheck(textEvent).checkedEvent).toBe(textEvent);
  });
});

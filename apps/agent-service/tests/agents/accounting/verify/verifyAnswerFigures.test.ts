import type { AgentStreamEvent } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { verifyAnswerFigures } from "../../../../src/agents/accounting/verify/verifyAnswerFigures.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";

const EVIDENCE = ["pay rent 200 SEK", JSON.stringify({ number: "JE-1060", total: "200.0000" })];

const runCheck = (answer: string, conversationType: "entry" | "chat" = "entry") => {
  const { logger, lines } = createCapturingLogger();
  const events: AgentStreamEvent[] = [];

  verifyAnswerFigures({
    answer,
    evidence: EVIDENCE,
    conversationType,
    conversationId: "c-1",
    logger,
    emit: (event) => events.push(event),
  });

  return { events, lines };
};

describe("verifyAnswerFigures", () => {
  it("adds nothing when every figure comes from the evidence", () => {
    const { events, lines } = runCheck("Drafted JE-1060 for 200.00 SEK.");

    expect(events).toEqual([]);
    expect(lines).toEqual([]);
  });

  it("warns after the answer and logs the figures it couldn't match", () => {
    const { events, lines } = runCheck("Drafted JE-1060 for 999 SEK.");

    expect(events).toEqual([
      { type: "text", delta: expect.stringContaining("Before you post, check these figures. I couldn't find them") },
    ]);

    expect(JSON.stringify(events)).toContain("999");
    expect(lines).toEqual([expect.objectContaining({ level: 40, unsupported: ["999"], conversationId: "c-1" })]);
  });

  it("says it plainly in a chat, where nothing is being posted", () => {
    const { events } = runCheck("The highest was 999 SEK.", "chat");

    expect(events).toEqual([
      { type: "text", delta: "\n\nI couldn't find these figures in your records, so double-check them: 999." },
    ]);
  });
});

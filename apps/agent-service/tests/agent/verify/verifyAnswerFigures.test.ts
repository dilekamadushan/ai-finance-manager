import type { AgentStreamEvent } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { verifyAnswerFigures } from "../../../src/agent/verify/verifyAnswerFigures.ts";
import { createCapturingLogger } from "../../helpers/createCapturingLogger.ts";

const EVIDENCE = ["pay rent 200 SEK", JSON.stringify({ number: "JE-1060", total: "200.0000" })];

const runCheck = (answer: string) => {
  const { logger, lines } = createCapturingLogger();
  const events: AgentStreamEvent[] = [];

  verifyAnswerFigures({
    answer,
    evidence: EVIDENCE,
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

    expect(events).toEqual([{ type: "text", delta: expect.stringContaining("couldn't match these figures") }]);
    expect(JSON.stringify(events)).toContain("999");
    expect(lines).toEqual([expect.objectContaining({ level: 40, unsupported: ["999"], conversationId: "c-1" })]);
  });
});

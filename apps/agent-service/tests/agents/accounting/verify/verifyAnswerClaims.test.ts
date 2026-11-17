import type { AgentStreamEvent } from "@spiich/shared";
import { describe, expect, it, vi } from "vitest";
import { verifyAnswerClaims } from "../../../../src/agents/accounting/verify/verifyAnswerClaims.ts";
import type { ClaimsVerifier } from "../../../../src/agents/shared/verify/types.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";

const RUN = {
  limits: { maxSteps: 1, maxOutputTokens: 500, modelMaxRetries: 0, timeoutMs: 5000 },
  abortSignal: AbortSignal.timeout(5000),
};

const UNBACKED_CLAIM = { claim: "Rent was 45,000 SEK", reason: "the records show 12,000" };

const runCheck = async (answer: string, verifyClaims: ClaimsVerifier) => {
  const { logger, lines } = createCapturingLogger();
  const events: AgentStreamEvent[] = [];
  const verification = await verifyAnswerClaims({
    answer,
    evidence: ["the user said: rent?"],
    conversationId: "c-1",
    verifyClaims,
    run: RUN,
    logger,
    emit: (event) => events.push(event),
  });

  return { verification, events, lines };
};

describe("verifyAnswerClaims", () => {
  it("says it is checking, and needs no warning when every claim is backed", async () => {
    const { verification, events, lines } = await runCheck("Rent was 12,000 SEK.", async () => ({
      unsupportedClaims: [],
    }));

    expect(verification).toBeNull();
    expect(events).toEqual([{ type: "verifying" }]);
    expect(lines).toEqual([]);
  });

  it("sends and returns the claims the records don't back, to show and save under the answer", async () => {
    const { verification, events, lines } = await runCheck(
      "Rent was 45,000 SEK.",
      vi.fn(async () => ({ unsupportedClaims: [UNBACKED_CLAIM] }))
    );

    expect(verification).toEqual({ status: "unbacked", claims: [UNBACKED_CLAIM] });
    expect(events).toEqual([{ type: "verifying" }, { type: "verification", verification }]);

    expect(lines).toEqual([
      expect.objectContaining({ level: 40, conversationId: "c-1", unsupportedClaims: [UNBACKED_CLAIM] }),
    ]);
  });

  it("says the answer couldn't be checked when the verifier fails", async () => {
    const { verification, events } = await runCheck(
      "Rent was 12,000 SEK.",
      vi.fn(async () => {
        throw new Error("overloaded");
      })
    );

    expect(verification).toEqual({ status: "unchecked" });
    expect(events.at(-1)).toEqual({ type: "verification", verification: { status: "unchecked" } });
  });

  it("checks nothing for an empty answer", async () => {
    const verifyClaims = vi.fn();
    const { verification, events } = await runCheck("  ", verifyClaims);

    expect(verifyClaims).not.toHaveBeenCalled();
    expect(verification).toBeNull();
    expect(events).toEqual([]);
  });
});

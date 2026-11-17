import type { MastraModelConfig } from "@mastra/core/llm";
import { describe, expect, it } from "vitest";
import { createClaimsVerifier } from "../../../../src/agents/shared/verify/createClaimsVerifier.ts";
import { findUnsupportedClaims } from "../../../../src/agents/shared/verify/findUnsupportedClaims.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";
import { createScriptedModel } from "../../../helpers/createScriptedModel.ts";

const RUN = {
  limits: { maxSteps: 1, maxOutputTokens: 500, modelMaxRetries: 0, timeoutMs: 5000 },
  abortSignal: AbortSignal.timeout(5000),
};

const runCheck = (verifierAnswer: string) => {
  const { logger, lines } = createCapturingLogger();
  const model = createScriptedModel([{ text: verifierAnswer }]);
  const verifyClaims = createClaimsVerifier(model as unknown as MastraModelConfig);
  const unsupportedClaims = findUnsupportedClaims({
    verifyClaims,
    text: "Rent was 45,000 SEK in October.",
    evidence: ['get_income_statement returned: {"rent":"12000"}'],
    run: RUN,
    logger,
  });

  return { model, unsupportedClaims, lines };
};

describe("findUnsupportedClaims", () => {
  it("returns what the verifier found unbacked, having shown it the text and every piece of evidence", async () => {
    const claim = { claim: "Rent was 45,000 SEK", reason: "the income statement shows 12,000" };
    const { model, unsupportedClaims } = runCheck(JSON.stringify({ unsupportedClaims: [claim] }));

    expect(await unsupportedClaims).toEqual([claim]);

    const task = JSON.stringify([...model.doGenerateCalls, ...model.doStreamCalls][0]?.prompt);

    expect(task).toContain("Rent was 45,000 SEK in October.");
    expect(task).toContain("get_income_statement returned:");
  });

  it("returns no claims when everything is backed", async () => {
    expect(await runCheck('{"unsupportedClaims":[]}').unsupportedClaims).toEqual([]);
  });

  it("returns null and warns when the check couldn't run, so the text counts as unchecked rather than backed", async () => {
    const { unsupportedClaims, lines } = runCheck("I think it's fine.");

    expect(await unsupportedClaims).toBeNull();
    expect(lines).toEqual([expect.objectContaining({ level: 40, msg: "claims could not be verified" })]);
  });
});

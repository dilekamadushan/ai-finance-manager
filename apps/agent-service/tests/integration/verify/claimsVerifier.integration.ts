import { describe, expect, it } from "vitest";
import { createClaimsVerifier } from "../../../src/agents/shared/verify/createClaimsVerifier.ts";
import { buildClaimsTask } from "../../../src/agents/shared/verify/buildClaimsTask.ts";
import { createRealChatModel } from "../../helpers/createRealChatModel.ts";

// The claims verifier with real Claude: it must flag what the evidence doesn't back and pass what it does.
const { model, limits } = createRealChatModel();
const verifyClaims = createClaimsVerifier(model);

const RENT_EVIDENCE = [
  "the user said: How much was rent in October?",
  'get_income_statement returned: {"from":"2026-10-01","to":"2026-10-31","lines":[{"name":"Office rent","amount":"12000.0000"},{"name":"Consulting services","amount":"45000.0000"}]}',
];

const findUnbackedClaims = async (text: string, evidence: string[]) => {
  const { unsupportedClaims } = await verifyClaims(buildClaimsTask({ text, evidence }), {
    limits,
    abortSignal: AbortSignal.timeout(limits.timeoutMs),
  });

  return unsupportedClaims;
};

describe("claims verifier with Claude", () => {
  it("passes an answer the evidence backs, written in its own words", async () => {
    expect(await findUnbackedClaims("Rent in October was about 12,000 SEK.", RENT_EVIDENCE)).toEqual([]);
  });

  it("flags a real figure attached to the wrong thing", async () => {
    const unbackedClaims = await findUnbackedClaims("Rent in October was 45,000 SEK.", RENT_EVIDENCE);

    expect(unbackedClaims.length, JSON.stringify(unbackedClaims)).toBeGreaterThan(0);
  });

  it("flags a calculation whose inputs aren't in the records, even though calculate returned it", async () => {
    const evidence = [
      ...RENT_EVIDENCE,
      'calculate returned: {"operation":"percentChange","values":["8000","12000"],"result":"50"}',
    ];
    const unbackedClaims = await findUnbackedClaims("Rent went up 50% from September's 8,000 SEK.", evidence);

    expect(unbackedClaims.length, JSON.stringify(unbackedClaims)).toBeGreaterThan(0);
  });
});

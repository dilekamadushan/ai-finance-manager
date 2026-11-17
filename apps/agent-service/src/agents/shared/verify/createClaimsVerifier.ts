import type { MastraModelConfig } from "@mastra/core/llm";
import { createStructuredCall } from "../llm/createStructuredCall.ts";
import { buildClaimsVerifierInstructions } from "./buildClaimsVerifierInstructions.ts";
import { claimsVerdictSchema } from "./claimsVerdictSchema.ts";
import { CLAIMS_VERIFIER_ID } from "./constants.ts";

/** One model call that lists what a text claims without the evidence backing it; shared by chat answers and alerts. */
export const createClaimsVerifier = (model: MastraModelConfig) =>
  createStructuredCall({
    name: CLAIMS_VERIFIER_ID,
    instructions: buildClaimsVerifierInstructions(),
    schema: claimsVerdictSchema,
    model,
  });

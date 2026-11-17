import type { Logger } from "@spiich/logger";
import type { z } from "zod";
import type { StructuredCall, StructuredCallRun } from "../llm/types.ts";
import type { claimsVerdictSchema } from "./claimsVerdictSchema.ts";

export type ClaimsVerdict = z.output<typeof claimsVerdictSchema>;

export type UnsupportedClaim = ClaimsVerdict["unsupportedClaims"][number];

export type ClaimsVerifier = StructuredCall<ClaimsVerdict>;

/** A text and what backs it: tool results and the user's words, each as one string. */
export type ClaimsTask = { text: string; evidence: string[] };

export type ClaimsCheck = ClaimsTask & {
  verifyClaims: ClaimsVerifier;
  run: StructuredCallRun;
  logger: Logger;
};

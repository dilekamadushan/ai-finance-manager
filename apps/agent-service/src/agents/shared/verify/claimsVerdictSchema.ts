import { z } from "zod";
import { MAX_UNSUPPORTED_CLAIMS } from "./constants.ts";

/** What the verifier found in a text: each statement the evidence doesn't back, and why. */
export const claimsVerdictSchema = z.object({
  unsupportedClaims: z
    .array(
      z.object({
        claim: z.string().describe("The statement as the text makes it, e.g. 'rent was 45,000 SEK in October'"),
        reason: z.string().describe("Why the evidence doesn't back it, in a few words"),
      })
    )
    .max(MAX_UNSUPPORTED_CLAIMS),
});

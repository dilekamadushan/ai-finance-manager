import { buildClaimsTask } from "./buildClaimsTask.ts";
import type { ClaimsCheck, UnsupportedClaim } from "./types.ts";

/** The claims the evidence doesn't back; null when the check couldn't run, so the caller treats the text as unchecked. */
export const findUnsupportedClaims = async ({
  verifyClaims,
  text,
  evidence,
  run,
  logger,
}: ClaimsCheck): Promise<UnsupportedClaim[] | null> => {
  try {
    const { unsupportedClaims } = await verifyClaims(buildClaimsTask({ text, evidence }), run);

    return unsupportedClaims;
  } catch (error) {
    logger.warn({ reason: error instanceof Error ? error.message : String(error) }, "claims could not be verified");

    return null;
  }
};

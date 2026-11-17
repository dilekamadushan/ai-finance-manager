import type { AnswerVerification } from "@spiich/shared";
import type { UnsupportedClaim } from "../../shared/verify/types.ts";

/** The warning an answer needs: none when everything is backed, the claims when some aren't, "unchecked" on failure. */
export const buildAnswerVerification = (unsupportedClaims: UnsupportedClaim[] | null): AnswerVerification | null => {
  if (unsupportedClaims === null) return { status: "unchecked" };

  if (unsupportedClaims.length === 0) return null;

  return { status: "unbacked", claims: unsupportedClaims };
};

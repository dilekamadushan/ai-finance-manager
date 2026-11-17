import type { AnswerVerification } from "@spiich/shared";
import { findUnsupportedClaims } from "../../shared/verify/findUnsupportedClaims.ts";
import type { AnswerCheck } from "../types.ts";
import { buildAnswerVerification } from "./buildAnswerVerification.ts";

/** After the answer streamed: says it is being checked, then sends the warning it needs, if any, to show under it. */
export const verifyAnswerClaims = async ({
  answer,
  evidence,
  conversationId,
  verifyClaims,
  run,
  logger,
  emit,
}: AnswerCheck): Promise<AnswerVerification | null> => {
  if (!answer.trim()) return null;

  emit({ type: "verifying" });

  const unsupportedClaims = await findUnsupportedClaims({ verifyClaims, text: answer, evidence, run, logger });
  const verification = buildAnswerVerification(unsupportedClaims);

  if (verification?.status === "unbacked") {
    logger.warn({ conversationId, unsupportedClaims }, "answer has claims its evidence doesn't back");
  }

  if (verification) emit({ type: "verification", verification });

  return verification;
};

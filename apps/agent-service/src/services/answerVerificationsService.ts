import { insertAnswerVerification } from "../repositories/answerVerificationsRepository.ts";
import type { SaveAnswerVerificationOptions } from "./types.ts";

/** Keeps the warning an answer was shown with; the user already saw it, so a failure is logged, not their problem. */
export const saveAnswerVerification = async ({
  dbClient,
  logger,
  userId,
  conversationId,
  messageId,
  verification,
}: SaveAnswerVerificationOptions) => {
  const claims = verification.status === "unbacked" ? verification.claims : [];

  try {
    await insertAnswerVerification(dbClient, {
      userId,
      conversationId,
      messageId,
      status: verification.status,
      claims,
    });
  } catch (error) {
    logger.error({ err: error, conversationId, messageId }, "answer verification not saved");
  }
};

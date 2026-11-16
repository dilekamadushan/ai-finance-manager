import { UNSUPPORTED_FIGURES_TEXT } from "../constants.ts";
import { findUnsupportedFigures } from "../../shared/verify/findUnsupportedFigures.ts";
import type { AnswerCheck } from "../types.ts";

export const verifyAnswerFigures = ({
  answer,
  evidence,
  conversationType,
  conversationId,
  logger,
  emit,
}: AnswerCheck) => {
  const unsupported = findUnsupportedFigures(answer, evidence);

  if (unsupported.length === 0) return;

  logger.warn({ conversationId, unsupported }, "answer has figures not found in its evidence");
  emit({ type: "text", delta: `\n\n${UNSUPPORTED_FIGURES_TEXT[conversationType]} ${unsupported.join(", ")}.` });
};

import type { AnswerVerification } from "@spiich/shared";
import type { AnswerVerificationRow } from "../repositories/types.ts";

export const mapAnswerVerification = (verificationRow: AnswerVerificationRow): AnswerVerification => {
  if (verificationRow.status === "unchecked") return { status: "unchecked" };

  return { status: "unbacked", claims: verificationRow.claims };
};

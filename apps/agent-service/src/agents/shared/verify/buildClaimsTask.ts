import type { ClaimsTask } from "./types.ts";

/** The text to check, then each piece of evidence on its own line. */
export const buildClaimsTask = ({ text, evidence }: ClaimsTask) =>
  `Text to check:\n${text}\n\nEvidence:\n${evidence.map((item) => `- ${item}`).join("\n")}`;

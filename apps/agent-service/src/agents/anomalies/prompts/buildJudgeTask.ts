import { describeDismissedAnomalies } from "./describeDismissedAnomalies.ts";
import { describeUserProfile } from "./describeUserProfile.ts";
import type { JudgeTaskInput } from "../types.ts";

/** The finding to judge, as a claim, plus the data to judge it by; the finder's reason is left out on purpose. */
export const buildJudgeTask = ({ finding, evidence, dismissedAnomalies, userProfile }: JudgeTaskInput) => {
  const relatedText = finding.relatedEntryNumber ? `, possibly a repeat of ${finding.relatedEntryNumber}` : "";

  return `Flagged: ${finding.entryNumber} as ${finding.type}${relatedText}.

The entries involved:
${JSON.stringify(evidence.relatedEntry ? [evidence.flaggedEntry, evidence.relatedEntry] : [evidence.flaggedEntry])}

The flagged account's history before the entry:
${JSON.stringify(evidence.accountHistory)}

The user already said these are not anomalies:
${describeDismissedAnomalies(dismissedAnomalies)}

What the user has told us about how they record things (their words, not checked facts):
${describeUserProfile(userProfile)}`;
};

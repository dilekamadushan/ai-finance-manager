import { ANOMALY_REASON_MAX_LENGTH, ANOMALY_TITLE_MAX_LENGTH, MAX_ANOMALY_FINDINGS } from "@spiich/shared";
import type { DroppedFinding, ProposedFinding, VerifiedAnomalies, VerifiedFinding } from "../types.ts";
import { readSeenEntries } from "./readSeenEntries.ts";

const readDropProblem = (finding: ProposedFinding, seenEntries: Map<string, string>): DroppedFinding | null => {
  const relatedSeen = !finding.relatedEntryNumber || seenEntries.has(finding.relatedEntryNumber);

  if (finding.type === "duplicate" && !finding.relatedEntryNumber) {
    return { entryNumber: finding.entryNumber, problem: "duplicate without its other copy" };
  }

  if (!seenEntries.has(finding.entryNumber) || !relatedSeen) {
    return { entryNumber: finding.entryNumber, problem: "entry not seen in the tool results" };
  }

  return null;
};

const resolveFinding = (finding: ProposedFinding, seenEntries: Map<string, string>): VerifiedFinding => ({
  ...finding,
  title: finding.title.trim().slice(0, ANOMALY_TITLE_MAX_LENGTH),
  reason: finding.reason.trim().slice(0, ANOMALY_REASON_MAX_LENGTH),
  entryId: seenEntries.get(finding.entryNumber)!,
  relatedEntryId: finding.relatedEntryNumber ? seenEntries.get(finding.relatedEntryNumber) : undefined,
});

/** Keeps findings whose entries the finder was given or a tool showed, so no invented entry reaches the judge. */
export const verifyAnomalies = (proposedFindings: ProposedFinding[], toolResults: unknown[]): VerifiedAnomalies => {
  const seenEntries = readSeenEntries(toolResults);
  const verifiedFindings: VerifiedFinding[] = [];
  const droppedFindings: DroppedFinding[] = [];
  const keptKeys = new Set<string>();

  proposedFindings.forEach((finding) => {
    const dropProblem = readDropProblem(finding, seenEntries);
    const key = `${finding.entryNumber}:${finding.type}`;

    if (dropProblem) {
      droppedFindings.push(dropProblem);

      return;
    }

    if (keptKeys.has(key) || verifiedFindings.length >= MAX_ANOMALY_FINDINGS) return;

    keptKeys.add(key);
    verifiedFindings.push(resolveFinding(finding, seenEntries));
  });

  return { verifiedFindings, droppedFindings };
};

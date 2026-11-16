import { ANOMALY_REASON_MAX_LENGTH, ANOMALY_TITLE_MAX_LENGTH } from "@spiich/shared";
import type { AnomalyEntry, JournalEntry } from "@spiich/shared";
import type { ConfirmedAnomaly } from "../../../mappers/types.ts";
import { findUnsupportedFigures } from "../../shared/verify/findUnsupportedFigures.ts";
import { buildJudgeTask } from "../prompts/buildJudgeTask.ts";
import type { JudgeAnomaliesRun, JudgeFindingRun } from "../types.ts";
import { collectJudgeEvidence } from "./collectJudgeEvidence.ts";

/** The entry as the alert will show it, taken from the records when the alert is raised. */
const mapAnomalyEntry = (entry: JournalEntry): AnomalyEntry => ({
  id: entry.id,
  number: entry.number,
  date: entry.date,
  description: entry.description,
  total: entry.total,
});

/** One finding: confirmed with the entries it names, or null when rejected or it couldn't be judged. */
const judgeOneFinding = async ({
  judgeFinding,
  finding,
  dismissedAnomalies,
  userProfile,
  apiClient,
  limits,
  abortSignal,
  logger,
}: JudgeFindingRun): Promise<ConfirmedAnomaly | null> => {
  try {
    const evidence = await collectJudgeEvidence(apiClient, finding);
    const judgeTask = buildJudgeTask({ finding, evidence, dismissedAnomalies, userProfile });
    const judgement = await judgeFinding(judgeTask, { limits, abortSignal });

    if (!judgement.confirmed) {
      logger.info({ entryNumber: finding.entryNumber, type: finding.type }, "anomaly finding rejected by the judge");

      return null;
    }

    const unsupportedFigures = findUnsupportedFigures(judgement.reason, [JSON.stringify(evidence)]);
    const figuresChecked = unsupportedFigures.length === 0;

    // Kept, but marked: the app shows a warning, and an alert we couldn't fully check is never more than low.
    if (!figuresChecked) {
      logger.warn(
        { entryNumber: finding.entryNumber, unsupportedFigures },
        "judge reason has figures not in its evidence"
      );
    }

    return {
      type: finding.type,
      severity: figuresChecked ? judgement.severity : "low",
      title: judgement.title.trim().slice(0, ANOMALY_TITLE_MAX_LENGTH),
      reason: judgement.reason.trim().slice(0, ANOMALY_REASON_MAX_LENGTH),
      figuresChecked,
      entry: mapAnomalyEntry(evidence.flaggedEntry),
      relatedEntry: evidence.relatedEntry ? mapAnomalyEntry(evidence.relatedEntry) : null,
    };
  } catch (error) {
    // Per finding: one that can't be judged must not stop the others.
    logger.error({ err: error, entryNumber: finding.entryNumber }, "anomaly finding could not be judged");

    return null;
  }
};

/** Each verified finding is judged on its own, in parallel (there are at most a handful). */
export const judgeAnomalies = async ({ findings, ...judgeRun }: JudgeAnomaliesRun) => {
  const judgedAnomalies = await Promise.all(findings.map((finding) => judgeOneFinding({ ...judgeRun, finding })));

  return judgedAnomalies.filter((anomaly): anomaly is ConfirmedAnomaly => anomaly !== null);
};

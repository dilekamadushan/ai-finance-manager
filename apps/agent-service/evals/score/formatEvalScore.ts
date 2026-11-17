import { PERCENT } from "../constants.ts";
import type { SuiteScore } from "../types.ts";
import { sumEvalScore } from "./sumEvalScore.ts";

const formatPercent = (passRate: number) => `${Math.round(passRate * PERCENT)}%`;

/** "Eval score: 18/21 (86%)", each suite's score, then every failed case with its reason. */
export const formatEvalScore = (suiteScores: SuiteScore[]) => {
  const { passed, total, passRate } = sumEvalScore(suiteScores);
  const suiteLines = suiteScores.map((suiteScore) => `  ${suiteScore.suite}: ${suiteScore.passed}/${suiteScore.total}`);
  const failureLines = suiteScores.flatMap((suiteScore) =>
    suiteScore.failed.map((failure) => `  ✗ ${suiteScore.suite} › ${failure.name}\n    ${failure.reason}`)
  );

  return [`Eval score: ${passed}/${total} (${formatPercent(passRate)})`, ...suiteLines, ...failureLines].join("\n");
};

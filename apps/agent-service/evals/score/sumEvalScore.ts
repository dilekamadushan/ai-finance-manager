import type { SuiteScore } from "../types.ts";

/** Every suite's cases together. */
export const sumEvalScore = (suiteScores: SuiteScore[]) => {
  const passed = suiteScores.reduce((total, suiteScore) => total + suiteScore.passed, 0);
  const total = suiteScores.reduce((sum, suiteScore) => sum + suiteScore.total, 0);

  return { passed, total, passRate: total === 0 ? 0 : passed / total };
};

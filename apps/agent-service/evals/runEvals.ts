import { startVitest } from "vitest/node";
import { EVAL_PASS_THRESHOLD } from "./constants.ts";
import { buildSuiteScores } from "./score/buildSuiteScores.ts";
import { formatEvalScore } from "./score/formatEvalScore.ts";
import { sumEvalScore } from "./score/sumEvalScore.ts";

// Runs the eval cases (or the suites named on the command line, e.g. "chat") and fails only below the threshold.
const vitest = await startVitest("test", process.argv.slice(2), { project: "eval", run: true, watch: false });
const suiteScores = buildSuiteScores(vitest.state.getFiles());
const { passRate } = sumEvalScore(suiteScores);

await vitest.close();

console.log(`\n${formatEvalScore(suiteScores)}`);
process.exitCode = passRate >= EVAL_PASS_THRESHOLD ? 0 : 1;

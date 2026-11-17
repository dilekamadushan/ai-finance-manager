import type { RunnerTask, RunnerTestCase, RunnerTestFile } from "vitest";
import { EVAL_CASES_FOLDER, EVAL_FILE_SUFFIX } from "../constants.ts";
import type { SuiteScore } from "../types.ts";

const collectTestCases = (tasks: RunnerTask[]): RunnerTestCase[] =>
  tasks.flatMap((task) => {
    if (task.type === "test") return [task];

    return "tasks" in task ? collectTestCases(task.tasks) : [];
  });

const readFailureReason = (testCase: RunnerTestCase) =>
  testCase.result?.errors?.[0]?.message.split("\n")[0] ?? testCase.result?.state ?? "not run";

/** Each eval file as a suite ("addWithAi/drafting"): how many of its cases passed, and the first line of why each other one failed. */
export const buildSuiteScores = (testFiles: RunnerTestFile[]): SuiteScore[] =>
  testFiles.map((testFile) => {
    const testCases = collectTestCases(testFile.tasks);
    const failedCases = testCases.filter((testCase) => testCase.result?.state !== "pass");

    return {
      suite: testFile.name.replace(EVAL_CASES_FOLDER, "").replace(EVAL_FILE_SUFFIX, ""),
      passed: testCases.length - failedCases.length,
      total: testCases.length,
      failed: failedCases.map((testCase) => ({ name: testCase.name, reason: readFailureReason(testCase) })),
    };
  });

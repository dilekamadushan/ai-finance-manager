/** A run passes when at least this share of the cases pass; evals are a signal, so a few misses are expected. */
export const EVAL_PASS_THRESHOLD = 0.9;

/** Add with AI may ask first; the eval answers with the first option, as a user clicking it would, this many times. */
export const MAX_ANSWERED_QUESTIONS = 2;

/** The note runAgentReply adds when an answer has figures that aren't in the records. */
export const FIGURES_WARNING_PATTERN = /couldn't find (these figures|them) in your records/;

export const EVAL_JUDGE_ID = "tally-eval-judge";

/** Eval files live under evals/cases/<area>/; a suite is named "<area>/<file>" in the score. */
export const EVAL_CASES_FOLDER = "evals/cases/";

export const EVAL_FILE_SUFFIX = ".eval.ts";

export const PERCENT = 100;

/** An anomaly check is a few model calls over 30 days of records; poll its status until it ends. */
export const ANOMALY_CHECK_POLL_MS = 2000;

export const ANOMALY_CHECK_TIMEOUT_MS = 240_000;

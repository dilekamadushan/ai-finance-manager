export const SERVICE_NAME = "agent-service";

export const DEFAULT_PORT = 4200;

/** Fast and cheap enough for a chat with tools; set AGENT_MODEL to another Claude model to compare. */
export const API_KEY_REQUIRED = "is required (repo-root .env locally, the ANTHROPIC_API_KEY secret in CI)";

export const DEFAULT_AGENT_MODEL = "claude-sonnet-5";

/** Model calls per user message (each tool round is one); the last one must answer without tools. */
export const DEFAULT_AGENT_MAX_STEPS = 6;

/** Tokens per model reply; entry drafts and short answers fit well under this. */
export const DEFAULT_AGENT_MAX_OUTPUT_TOKENS = 1500;

/** A Claude call that fails with 429, 529 or 5xx is retried this many times, with backoff (honours retry-after). */
export const DEFAULT_AGENT_MODEL_MAX_RETRIES = 2;

/** A whole reply (all model calls and tool calls) is stopped after this. */
export const DEFAULT_AGENT_TIMEOUT_MS = 60_000;

/** The last hour of a day, for ANOMALY_DETECTION_HOUR_UTC. */
export const MAX_HOUR_UTC = 23;

/** Anomaly detection runs run every day at this hour (UTC); the records rarely change at night. */
export const DEFAULT_ANOMALY_DETECTION_HOUR_UTC = 2;

/** No wait after a post, so a new alert shows within the demo; raise it to give a batch of posts one check. */
export const DEFAULT_ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS = 0;

/** Model calls for one anomaly detection: it searches the period, then looks up history for anything odd. */
export const DEFAULT_ANOMALY_MAX_STEPS = 12;

/** The finder's answer is a list of findings, longer than a chat reply. */
export const DEFAULT_ANOMALY_MAX_OUTPUT_TOKENS = 4000;

/** A whole anomaly detection (finding and judging) is stopped after this. */
export const DEFAULT_ANOMALY_TIMEOUT_MS = 180_000;

/** One accounting-mcp tool call gives up after this. */
export const DEFAULT_MCP_TIMEOUT_MS = 20_000;

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_RATE_LIMIT_MAX = 120;
export const DEFAULT_RATE_LIMIT_WRITE_MAX = 30;

/** Non-zero exit makes Docker restart the container. */
export const EXIT_CODE_FAILURE = 1;

/** Long enough that it can't be guessed. */
export const MIN_ACCOUNTING_API_KEY_LENGTH = 32;

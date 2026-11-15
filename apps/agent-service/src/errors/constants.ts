export const RATE_LIMITED_STATUS = 429;

/** Anthropic answers 529 when it is overloaded. */
export const OVERLOADED_STATUS = 529;

export const SERVER_ERROR_MIN_STATUS = 500;

export const BAD_REQUEST_STATUS = 400;

export const CONTEXT_LIMIT_HINT = /prompt is too long|context.{0,20}(?:length|window)|too many tokens/i;

export const TIMEOUT_ERROR_NAMES: readonly string[] = ["TimeoutError", "MastraTimeoutError"];

export const ABORT_ERROR_NAME = "AbortError";

/** What the user sees for each kind of failed reply; never the provider's raw message. */
export const REPLY_FAILURE_MESSAGES = {
  rate_limited: "The AI is getting too many requests right now. Wait a moment and try again.",
  overloaded: "The AI service is busy right now. Try again in a minute, or fill in the form yourself.",
  context_exceeded: "This conversation has become too long for the AI. Start a new one.",
  timeout: "The AI took too long to answer. Try again, or fill in the form yourself.",
  tools_unavailable: "I can't reach your records right now. Try again in a moment, or fill in the form yourself.",
  aborted: "The reply was stopped.",
  unknown: "The AI couldn't answer right now. Try again, or fill in the form yourself.",
} as const;

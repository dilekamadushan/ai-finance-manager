import {
  ABORT_ERROR_NAME,
  BAD_REQUEST_STATUS,
  CONTEXT_LIMIT_HINT,
  OVERLOADED_STATUS,
  RATE_LIMITED_STATUS,
  SERVER_ERROR_MIN_STATUS,
  TIMEOUT_ERROR_NAMES,
} from "./constants.ts";
import { McpToolsUnavailableError } from "./McpToolsUnavailableError.ts";
import type { ErrorLike, ReplyFailure } from "./types.ts";

/** Errors arrive wrapped (Mastra around the AI SDK around the provider) */
const listCauses = (error: unknown) => {
  const chain: ErrorLike[] = [];
  let current: unknown = error;

  while (current && typeof current === "object" && !chain.includes(current as ErrorLike)) {
    chain.push(current as ErrorLike);
    current = (current as ErrorLike).cause;
  }

  return chain;
};

const findStatus = (chain: ErrorLike[]) => {
  const withStatus = chain.find((item) => typeof item.statusCode === "number" || typeof item.status === "number");

  return Number(withStatus?.statusCode ?? withStatus?.status ?? 0);
};

export const parseTypeOfError = (llmError: unknown): ReplyFailure => {
  const chain = listCauses(llmError);
  const names = chain.map((item) => String(item.name ?? ""));
  const messages = chain.map((item) => String(item.message ?? "")).join(" ");
  const status = findStatus(chain);

  if (names.includes(ABORT_ERROR_NAME)) return "aborted";

  if (chain.some((item) => item instanceof McpToolsUnavailableError)) return "tools_unavailable";

  if (names.some((name) => TIMEOUT_ERROR_NAMES.includes(name))) return "timeout";

  if (status === RATE_LIMITED_STATUS) return "rate_limited";

  if (status === OVERLOADED_STATUS || status >= SERVER_ERROR_MIN_STATUS) return "overloaded";

  if (status === BAD_REQUEST_STATUS && CONTEXT_LIMIT_HINT.test(messages)) return "context_exceeded";

  return "unknown";
};

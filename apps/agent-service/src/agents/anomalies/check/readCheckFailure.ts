import { AccountingApiError } from "@spiich/accounting-client";
import { CHECK_RUN_FAILURES } from "../../../services/constants.ts";
import { FinderSkippedToolsError } from "../../../errors/FinderSkippedToolsError.ts";
import { McpToolsUnavailableError } from "../../../errors/McpToolsUnavailableError.ts";
import { TIME_LIMIT_ERROR_NAMES } from "../constants.ts";

/** What a failed run keeps as its reason: short and safe to show; the error itself is in the log line. */
export const readCheckFailure = (error: unknown) => {
  if (error instanceof Error && TIME_LIMIT_ERROR_NAMES.includes(error.name)) return CHECK_RUN_FAILURES.timedOut;

  if (error instanceof FinderSkippedToolsError) return CHECK_RUN_FAILURES.noLookup;

  if (error instanceof AccountingApiError || error instanceof McpToolsUnavailableError) {
    return CHECK_RUN_FAILURES.recordsUnreadable;
  }

  return CHECK_RUN_FAILURES.unexpected;
};

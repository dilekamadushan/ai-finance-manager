import { AccountingApiError } from "@spiich/accounting-client";
import { ANOMALY_DETECTION_FAILURES } from "../../../services/constants.ts";
import { FinderSkippedToolsError } from "../../../errors/FinderSkippedToolsError.ts";
import { McpToolsUnavailableError } from "../../../errors/McpToolsUnavailableError.ts";
import { TIME_LIMIT_ERROR_NAMES } from "../constants.ts";

/** What a failed run keeps as its reason: short and safe to show; the error itself is in the log line. */
export const readAnomalyDetectionFailure = (error: unknown) => {
  if (error instanceof Error && TIME_LIMIT_ERROR_NAMES.includes(error.name)) return ANOMALY_DETECTION_FAILURES.timedOut;

  if (error instanceof FinderSkippedToolsError) return ANOMALY_DETECTION_FAILURES.noLookup;

  if (error instanceof AccountingApiError || error instanceof McpToolsUnavailableError) {
    return ANOMALY_DETECTION_FAILURES.recordsUnreadable;
  }

  return ANOMALY_DETECTION_FAILURES.unexpected;
};

import type { FieldError } from "@spiich/shared";
import { SERVER_ERROR_MIN_STATUS, UNREACHABLE_STATUS } from "./constants.ts";
import type { AccountingApiErrorOptions } from "./types.ts";

/**
 * accounting-api refused, timed out or couldn't be reached. The message is safe to show to the model and the user;
 * the original error stays in `cause` for the logs.
 */
export class AccountingApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldError[];
  readonly correlationId: string | null;

  constructor({ status, message, fieldErrors = [], correlationId = null, cause }: AccountingApiErrorOptions) {
    super(message, { cause });
    this.name = "AccountingApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.correlationId = correlationId;
  }

  /** The service itself failed (down, timed out, 5xx), as opposed to refusing the request. */
  get isServiceFailure() {
    return this.status === UNREACHABLE_STATUS || this.status >= SERVER_ERROR_MIN_STATUS;
  }
}

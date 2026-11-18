import { DomainError } from "@spiich/errors";
import { HTTP_STATUS } from "@spiich/shared";
import { BODY_PARSE_FAILED, BODY_TOO_LARGE } from "../constants.ts";

/** A body express.json() couldn't read is the client's mistake: a 400 or 413, not a crash. */
export const readBodyParserError = (error: unknown): DomainError | null => {
  const type = (error as { type?: unknown } | null)?.type;

  if (type === BODY_PARSE_FAILED) {
    return new DomainError({
      status: HTTP_STATUS.badRequest,
      title: "Invalid request",
      detail: "The request body isn't valid JSON",
    });
  }

  if (type === BODY_TOO_LARGE) {
    return new DomainError({
      status: HTTP_STATUS.payloadTooLarge,
      title: "Request too large",
      detail: "The request body is too large",
    });
  }

  return null;
};

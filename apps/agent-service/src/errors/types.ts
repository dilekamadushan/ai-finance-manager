import type { Logger } from "@spiich/logger";
import type { REPLY_FAILURE_MESSAGES } from "./constants.ts";

/** Provider-neutral kinds of failed reply: the model (rate limited, overloaded, too long), the clock, the user, or us. */
export type ReplyFailure = keyof typeof REPLY_FAILURE_MESSAGES;

/** The fields we read from any error in the cause chain. */
export type ErrorLike = { name?: unknown; message?: unknown; statusCode?: unknown; status?: unknown; cause?: unknown };

export type ReplyErrorContext = { logger: Logger; conversationId: string };

import type { Logger } from "@spiich/logger";

/** `operation` names the service function that ran the query, so a failure says what was being done. */
export type DbErrorContext = { logger: Logger; operation: string };

export type ConstraintError = { status: number; field?: string; message: string };

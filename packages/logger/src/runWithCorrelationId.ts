import { logContext } from "./logContext.ts";

/** Runs work with a correlation id attached, e.g. a scheduled job that has no incoming HTTP request. */
export const runWithCorrelationId = <Result>(correlationId: string, work: () => Result) =>
  logContext.run({ correlationId }, work);

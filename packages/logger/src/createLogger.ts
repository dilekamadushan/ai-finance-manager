import { pino } from "pino";
import { DEFAULT_LOG_LEVEL, PRETTY_LOG_FORMAT, REDACTED_PATHS } from "./constants.ts";
import { logContext } from "./logContext.ts";
import type { CreateLoggerOptions } from "./types.ts";

export const createLogger = ({
  service,
  level = process.env.LOG_LEVEL ?? DEFAULT_LOG_LEVEL,
  format = process.env.LOG_FORMAT,
}: CreateLoggerOptions) =>
  pino({
    level,
    base: { service },
    redact: { paths: [...REDACTED_PATHS], censor: "[redacted]" },
    transport: format === PRETTY_LOG_FORMAT ? { target: "pino-pretty", options: { singleLine: true } } : undefined,
    mixin: () => ({ ...logContext.getStore() }),
  });

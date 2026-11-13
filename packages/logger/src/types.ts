import type { Logger } from "pino";

export type LogContext = { correlationId: string; userId?: string };

export type CreateLoggerOptions = { service: string; level?: string; format?: string };

export type { Logger };

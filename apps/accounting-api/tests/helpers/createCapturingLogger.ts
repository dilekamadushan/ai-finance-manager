import { pino } from "pino";

/** A real pino logger that keeps every line, so tests can check what was logged and at which level. */
export const createCapturingLogger = () => {
  const lines: Record<string, unknown>[] = [];
  const logger = pino({ level: "info" }, { write: (line: string) => void lines.push(JSON.parse(line)) });

  return { logger, lines };
};

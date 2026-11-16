import { pino } from "pino";
import type { CapturedLogLine } from "./types.ts";

/** A real pino logger that keeps every line, so tests can check what was logged and at which level. */
export const createCapturingLogger = () => {
  const lines: CapturedLogLine[] = [];
  const logger = pino({ level: "info" }, { write: (line: string) => void lines.push(JSON.parse(line)) });

  return { logger, lines };
};

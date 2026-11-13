import { PG_ERROR_CODE_LENGTH } from "./constants.ts";
import type { PgErrorInfo } from "./types.ts";

export const readPgError = (error: unknown): PgErrorInfo | null => {
  const candidate = (error as { cause?: unknown })?.cause ?? error;

  if (typeof candidate !== "object" || candidate === null || !("code" in candidate)) return null;

  const { code, constraint, message } = candidate as { code: unknown; constraint?: unknown; message?: unknown };

  if (typeof code !== "string" || code.length !== PG_ERROR_CODE_LENGTH) return null;

  return {
    code,
    constraint: typeof constraint === "string" ? constraint : null,
    message: typeof message === "string" ? message : "",
  };
};

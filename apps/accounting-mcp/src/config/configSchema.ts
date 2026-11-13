import { z } from "zod";
import {
  DEFAULT_ACCOUNTING_API_TIMEOUT_MS,
  DEFAULT_PORT,
  DEFAULT_RATE_LIMIT_MAX,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  DEFAULT_RATE_LIMIT_WRITE_MAX,
} from "./constants.ts";

export const configSchema = z.object({
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  ACCOUNTING_API_URL: z.url(),
  ACCOUNTING_API_TIMEOUT_MS: z.coerce.number().int().positive().default(DEFAULT_ACCOUNTING_API_TIMEOUT_MS),
  LOG_LEVEL: z.string().default("info"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_WINDOW_MS),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_MAX),
  RATE_LIMIT_WRITE_MAX: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_WRITE_MAX),
});

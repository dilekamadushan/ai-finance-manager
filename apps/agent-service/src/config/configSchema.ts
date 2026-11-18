import { z } from "zod";
import {
  DEFAULT_AGENT_MAX_OUTPUT_TOKENS,
  DEFAULT_AGENT_MAX_STEPS,
  DEFAULT_AGENT_MODEL_MAX_RETRIES,
  DEFAULT_AGENT_MODEL,
  DEFAULT_AGENT_TIMEOUT_MS,
  DEFAULT_ANOMALY_DETECTION_HOUR_UTC,
  DEFAULT_ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS,
  DEFAULT_ANOMALY_MAX_OUTPUT_TOKENS,
  DEFAULT_ANOMALY_MAX_STEPS,
  DEFAULT_ANOMALY_TIMEOUT_MS,
  DEFAULT_MCP_TIMEOUT_MS,
  DEFAULT_PORT,
  DEFAULT_RATE_LIMIT_MAX,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  DEFAULT_RATE_LIMIT_WRITE_MAX,
  API_KEY_REQUIRED,
  MAX_HOUR_UTC,
  MIN_ACCOUNTING_API_KEY_LENGTH,
} from "./constants.ts";

export const configSchema = z.object({
  // Shared by Tally's services to call each other; a secret, from the environment only.
  ACCOUNTING_API_KEY: z.string().min(MIN_ACCOUNTING_API_KEY_LENGTH),
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  DATABASE_URL: z.url(),
  ACCOUNTING_MCP_URL: z.url(),
  ACCOUNTING_API_URL: z.url(),
  ANOMALY_DETECTION_ENABLED: z.enum(["true", "false"]).default("true"),
  ANOMALY_DETECTION_HOUR_UTC: z.coerce
    .number()
    .int()
    .min(0)
    .max(MAX_HOUR_UTC)
    .default(DEFAULT_ANOMALY_DETECTION_HOUR_UTC),
  ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS),
  ANOMALY_MAX_STEPS: z.coerce.number().int().min(1).default(DEFAULT_ANOMALY_MAX_STEPS),
  ANOMALY_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(DEFAULT_ANOMALY_MAX_OUTPUT_TOKENS),
  ANOMALY_TIMEOUT_MS: z.coerce.number().int().positive().default(DEFAULT_ANOMALY_TIMEOUT_MS),
  ANTHROPIC_API_KEY: z.string({ error: API_KEY_REQUIRED }).trim().min(1, { error: API_KEY_REQUIRED }),
  AGENT_MODEL: z.string().trim().min(1).default(DEFAULT_AGENT_MODEL),
  AGENT_MAX_STEPS: z.coerce.number().int().min(1).default(DEFAULT_AGENT_MAX_STEPS),
  AGENT_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(DEFAULT_AGENT_MAX_OUTPUT_TOKENS),
  AGENT_MODEL_MAX_RETRIES: z.coerce.number().int().min(0).default(DEFAULT_AGENT_MODEL_MAX_RETRIES),
  AGENT_TIMEOUT_MS: z.coerce.number().int().positive().default(DEFAULT_AGENT_TIMEOUT_MS),
  MCP_TIMEOUT_MS: z.coerce.number().int().positive().default(DEFAULT_MCP_TIMEOUT_MS),
  LOG_LEVEL: z.string().default("info"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_WINDOW_MS),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_MAX),
  RATE_LIMIT_WRITE_MAX: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_WRITE_MAX),
});

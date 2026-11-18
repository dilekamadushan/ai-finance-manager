import { configSchema } from "./configSchema.ts";
import type { Config } from "./types.ts";

export const loadConfig = (environment: NodeJS.ProcessEnv = process.env): Config => {
  const result = configSchema.safeParse(environment);

  if (!result.success) {
    const problems = result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);

    throw new Error(`Invalid configuration. ${problems.join("; ")}`);
  }

  const values = result.data;

  return {
    port: values.PORT,
    databaseUrl: values.DATABASE_URL,
    accountingMcp: {
      url: values.ACCOUNTING_MCP_URL,
      timeoutMs: values.MCP_TIMEOUT_MS,
      apiKey: values.ACCOUNTING_API_KEY,
    },
    accountingApi: {
      url: values.ACCOUNTING_API_URL,
      timeoutMs: values.MCP_TIMEOUT_MS,
      apiKey: values.ACCOUNTING_API_KEY,
    },
    llm: { apiKey: values.ANTHROPIC_API_KEY, model: values.AGENT_MODEL },
    agentLimits: {
      maxSteps: values.AGENT_MAX_STEPS,
      maxOutputTokens: values.AGENT_MAX_OUTPUT_TOKENS,
      modelMaxRetries: values.AGENT_MODEL_MAX_RETRIES,
      timeoutMs: values.AGENT_TIMEOUT_MS,
    },
    anomalyDetection: {
      scheduled: values.ANOMALY_DETECTION_ENABLED === "true",
      hourUtc: values.ANOMALY_DETECTION_HOUR_UTC,
      afterPostingDelayMs: values.ANOMALY_DETECTION_AFTER_POSTING_DELAY_MS,
      limits: {
        maxSteps: values.ANOMALY_MAX_STEPS,
        maxOutputTokens: values.ANOMALY_MAX_OUTPUT_TOKENS,
        modelMaxRetries: values.AGENT_MODEL_MAX_RETRIES,
        timeoutMs: values.ANOMALY_TIMEOUT_MS,
      },
    },
    logLevel: values.LOG_LEVEL,
    rateLimit: {
      windowMs: values.RATE_LIMIT_WINDOW_MS,
      max: values.RATE_LIMIT_MAX,
      writeMax: values.RATE_LIMIT_WRITE_MAX,
    },
  };
};

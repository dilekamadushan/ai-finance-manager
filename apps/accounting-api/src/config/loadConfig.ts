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
    accountingApiKey: values.ACCOUNTING_API_KEY,
    logLevel: values.LOG_LEVEL,
    rateLimit: {
      windowMs: values.RATE_LIMIT_WINDOW_MS,
      max: values.RATE_LIMIT_MAX,
      writeMax: values.RATE_LIMIT_WRITE_MAX,
    },
    recurring: { enabled: values.RECURRING_ENABLED, intervalMs: values.RECURRING_INTERVAL_MS },
  };
};

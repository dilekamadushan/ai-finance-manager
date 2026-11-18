import type { RateLimitConfig } from "@spiich/middleware";

export type Config = {
  port: number;
  databaseUrl: string;
  accountingApiKey: string;
  logLevel: string;
  rateLimit: RateLimitConfig;
  recurring: RecurringSettings;
};

/** Whether the schedule creates recurring drafts, and how often it looks for due ones. */
export type RecurringSettings = { enabled: boolean; intervalMs: number };

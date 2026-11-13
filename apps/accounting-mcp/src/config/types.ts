import type { RateLimitConfig } from "@spiich/middleware";

export type Config = {
  port: number;
  accountingApi: { baseUrl: string; timeoutMs: number };
  logLevel: string;
  rateLimit: RateLimitConfig;
};

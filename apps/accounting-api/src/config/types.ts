import type { RateLimitConfig } from "@spiich/middleware";

export type Config = {
  port: number;
  databaseUrl: string;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

import type { RateLimitConfig } from "@spiich/middleware";

export type AgentLimits = { maxSteps: number; maxOutputTokens: number; modelMaxRetries: number; timeoutMs: number };

export type Config = {
  port: number;
  databaseUrl: string;
  accountingMcp: { url: string; timeoutMs: number };
  llm: { apiKey: string; model: string };
  agentLimits: AgentLimits;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

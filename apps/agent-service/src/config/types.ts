import type { RateLimitConfig } from "@spiich/middleware";

export type AgentLimits = { maxSteps: number; maxOutputTokens: number; modelMaxRetries: number; timeoutMs: number };

/** The daily anomaly check: whether it runs on its own, when, and the limits of one check. */
export type AnomalyCheckSettings = { scheduled: boolean; hourUtc: number; limits: AgentLimits };

export type Config = {
  port: number;
  databaseUrl: string;
  accountingMcp: { url: string; timeoutMs: number };
  accountingApi: { url: string; timeoutMs: number };
  llm: { apiKey: string; model: string };
  agentLimits: AgentLimits;
  anomalyChecks: AnomalyCheckSettings;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

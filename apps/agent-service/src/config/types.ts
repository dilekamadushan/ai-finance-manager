import type { RateLimitConfig } from "@spiich/middleware";

export type AgentLimits = { maxSteps: number; maxOutputTokens: number; modelMaxRetries: number; timeoutMs: number };

/** The daily anomaly detection: whether it runs on its own, when, and the limits of one check. */
export type AnomalyDetectionSettings = { scheduled: boolean; hourUtc: number; limits: AgentLimits };

export type Config = {
  port: number;
  databaseUrl: string;
  accountingMcp: { url: string; timeoutMs: number };
  accountingApi: { url: string; timeoutMs: number };
  llm: { apiKey: string; model: string };
  agentLimits: AgentLimits;
  anomalyDetection: AnomalyDetectionSettings;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

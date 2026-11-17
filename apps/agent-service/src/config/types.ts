import type { RateLimitConfig } from "@spiich/middleware";

export type AgentLimits = { maxSteps: number; maxOutputTokens: number; modelMaxRetries: number; timeoutMs: number };

/** The daily anomaly detection: whether it runs on its own, when, and the limits of one check. */
export type AnomalyDetectionSettings = { scheduled: boolean; hourUtc: number; limits: AgentLimits };

export type Config = {
  port: number;
  databaseUrl: string;
  /** Both are called with the shared service key, acting for the user a reply or check is for. */
  accountingMcp: { url: string; timeoutMs: number; serviceApiKey: string };
  accountingApi: { url: string; timeoutMs: number; serviceApiKey: string };
  llm: { apiKey: string; model: string };
  agentLimits: AgentLimits;
  anomalyDetection: AnomalyDetectionSettings;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

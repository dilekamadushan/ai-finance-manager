import type { RateLimitConfig } from "@spiich/middleware";

export type AgentLimits = { maxSteps: number; maxOutputTokens: number; modelMaxRetries: number; timeoutMs: number };

/** Anomaly detection: whether it runs nightly and when, how long it waits after a post, and one check's limits. */
export type AnomalyDetectionSettings = {
  scheduled: boolean;
  hourUtc: number;
  afterPostingDelayMs: number;
  limits: AgentLimits;
};

export type Config = {
  port: number;
  databaseUrl: string;
  /** Both are called with the accounting API key, acting for the user a reply or check is for. */
  accountingMcp: { url: string; timeoutMs: number; apiKey: string };
  accountingApi: { url: string; timeoutMs: number; apiKey: string };
  llm: { apiKey: string; model: string };
  agentLimits: AgentLimits;
  anomalyDetection: AnomalyDetectionSettings;
  logLevel: string;
  rateLimit: RateLimitConfig;
};

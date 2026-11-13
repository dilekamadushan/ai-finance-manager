import type { Client } from "@modelcontextprotocol/sdk/client/index.js";

export type TestClient = { client: Client; close: () => Promise<void> };

export type RecordedApiRequest = { method: string; path: string; headers: Record<string, string>; body: unknown };

export type CapturedLogLine = { level: number; msg: string; [field: string]: unknown };

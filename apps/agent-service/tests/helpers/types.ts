import type { Logger } from "@spiich/logger";

export type ScriptedStep =
  | { tool: string; input: Record<string, unknown> }
  | { text: string; finishReason?: string }
  | { error: { statusCode: number; message: string } };

export type RecordedToolCall = { tool: string; args: unknown; headers: Record<string, string | undefined> };

export type FakeMcpOptions = { failDraft?: boolean };

/** `logger` lets a test read what was logged; without it the service logs nothing. */
export type AgentServiceOptions = { mcpUrl: string; model: unknown; maxSteps?: number; logger?: Logger };

export type SendMessageOptions = {
  baseUrl: string;
  conversationId: string;
  text: string;
  headers?: Record<string, string>;
};

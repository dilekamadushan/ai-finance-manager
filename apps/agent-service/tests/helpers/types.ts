export type ScriptedStep =
  | { tool: string; input: Record<string, unknown> }
  | { text: string; finishReason?: string }
  | { error: { statusCode: number; message: string } };

export type RecordedToolCall = { tool: string; args: unknown; headers: Record<string, string | undefined> };

export type FakeMcpOptions = { failDraft?: boolean };

export type AgentServiceOptions = { mcpUrl: string; model: unknown; maxSteps?: number };

export type SendMessageOptions = {
  baseUrl: string;
  conversationId: string;
  text: string;
  headers?: Record<string, string>;
};

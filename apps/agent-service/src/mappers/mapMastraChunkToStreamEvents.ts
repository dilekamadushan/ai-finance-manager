import type { AgentStreamEvent } from "@spiich/shared";
import { ASK_USER_TOOL, CREATE_DRAFT_ENTRY_TOOL } from "../agent/tools/constants.ts";
import { HIDDEN_TOOLS } from "../agent/constants.ts";
import { readDraftEntry } from "./readDraftEntry.ts";
import type { ChunkLike } from "../agent/types.ts";

const readQuestion = (args: unknown): AgentStreamEvent => {
  const { question, options } = (args ?? {}) as { question?: unknown; options?: unknown };

  return {
    type: "question",
    question: String(question ?? ""),
    options: Array.isArray(options) ? options.map(String) : [],
  };
};

const translateToolResult = (toolName: string, result: unknown): AgentStreamEvent[] => {
  const finished: AgentStreamEvent = { type: "tool", name: toolName, status: "finished" };

  if (toolName !== CREATE_DRAFT_ENTRY_TOOL) return [finished];

  const entry = readDraftEntry(result);

  return entry ? [finished, { type: "draft", entry }] : [finished];
};

/** One Mastra stream chunk → the events our API streams (AgentStreamEvent); chunks the UI doesn't need become none. */
export const mapMastraChunkToStreamEvents = ({ type, payload = {} }: ChunkLike): AgentStreamEvent[] => {
  const toolName = String(payload.toolName ?? "");

  if (type === "text-delta") return [{ type: "text", delta: String(payload.text ?? "") }];

  if (toolName === ASK_USER_TOOL) return type === "tool-call" ? [readQuestion(payload.args)] : [];

  if (HIDDEN_TOOLS.includes(toolName)) return [];

  if (type === "tool-call") return [{ type: "tool", name: toolName, status: "started" }];

  if (type === "tool-result" && payload.isError !== true) return translateToolResult(toolName, payload.result);

  if (type === "tool-result" || type === "tool-error") return [{ type: "tool", name: toolName, status: "failed" }];

  return [];
};

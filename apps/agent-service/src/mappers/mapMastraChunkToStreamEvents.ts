import type { AgentStreamEvent } from "@spiich/shared";
import { ASK_USER_TOOL, CREATE_DRAFT_ENTRY_TOOL, SUGGEST_ACCOUNTS_TOOL } from "../agents/accounting/tools/constants.ts";
import { HIDDEN_TOOLS } from "../agents/accounting/constants.ts";
import { readAccountSuggestions } from "./readAccountSuggestions.ts";
import { readAgentQuestion } from "./readAgentQuestion.ts";
import { readDraftEntry } from "./readDraftEntry.ts";
import { readToolFailure } from "./readToolFailure.ts";
import { readToolResult } from "./readToolResult.ts";
import type { ChunkLike } from "../agents/shared/types.ts";

/** The data a tool returned that the UI shows: a saved draft, suggested accounts, the entries found, or a report. */
const readToolData = (toolName: string, result: unknown): AgentStreamEvent | null => {
  if (toolName === SUGGEST_ACCOUNTS_TOOL) return { type: "suggestion", lines: readAccountSuggestions(result) };

  if (toolName === CREATE_DRAFT_ENTRY_TOOL) {
    const draftEntry = readDraftEntry(result);

    return draftEntry ? { type: "draft", entry: draftEntry } : null;
  }

  const toolResult = readToolResult(toolName, result);

  return toolResult ? { type: "result", result: toolResult } : null;
};

const translateToolResult = (toolName: string, result: unknown): AgentStreamEvent[] => {
  const finished: AgentStreamEvent = { type: "tool", name: toolName, status: "finished" };
  const dataEvent = readToolData(toolName, result);

  return dataEvent ? [finished, dataEvent] : [finished];
};

/** One Mastra stream chunk → the events our API streams (AgentStreamEvent); chunks the UI doesn't need become none. */
export const mapMastraChunkToStreamEvents = (chunk: ChunkLike): AgentStreamEvent[] => {
  const { type, payload = {} } = chunk;
  const toolName = String(payload.toolName ?? "");

  if (type === "text-delta") return [{ type: "text", delta: String(payload.text ?? "") }];

  if (toolName === ASK_USER_TOOL) {
    return type === "tool-call" ? [{ type: "question", ...readAgentQuestion(payload.args) }] : [];
  }

  if (HIDDEN_TOOLS.includes(toolName)) return [];

  if (type === "tool-call") return [{ type: "tool", name: toolName, status: "started" }];

  if (readToolFailure(chunk)) return [{ type: "tool", name: toolName, status: "failed" }];

  if (type === "tool-result") return translateToolResult(toolName, payload.result);

  return [];
};

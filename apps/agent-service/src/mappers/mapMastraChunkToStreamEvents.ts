import type { AgentStreamEvent } from "@spiich/shared";
import { ASK_USER_TOOL, CREATE_DRAFT_ENTRY_TOOL, SEARCH_TRANSACTIONS_TOOL } from "../agent/tools/constants.ts";
import { HIDDEN_TOOLS } from "../agent/constants.ts";
import { readAgentQuestion } from "./readAgentQuestion.ts";
import { readDraftEntry } from "./readDraftEntry.ts";
import { readTransactionsResult } from "./readTransactionsResult.ts";
import type { ChunkLike } from "../agent/types.ts";

/** The data a tool returned that the UI shows: a saved draft, or the entries a search found. */
const readToolData = (toolName: string, result: unknown): AgentStreamEvent | null => {
  if (toolName === CREATE_DRAFT_ENTRY_TOOL) {
    const entry = readDraftEntry(result);

    return entry ? { type: "draft", entry } : null;
  }

  if (toolName === SEARCH_TRANSACTIONS_TOOL) {
    const found = readTransactionsResult(result);

    return found ? { type: "result", result: found } : null;
  }

  return null;
};

const translateToolResult = (toolName: string, result: unknown): AgentStreamEvent[] => {
  const finished: AgentStreamEvent = { type: "tool", name: toolName, status: "finished" };
  const dataEvent = readToolData(toolName, result);

  return dataEvent ? [finished, dataEvent] : [finished];
};

/** One Mastra stream chunk → the events our API streams (AgentStreamEvent); chunks the UI doesn't need become none. */
export const mapMastraChunkToStreamEvents = ({ type, payload = {} }: ChunkLike): AgentStreamEvent[] => {
  const toolName = String(payload.toolName ?? "");

  if (type === "text-delta") return [{ type: "text", delta: String(payload.text ?? "") }];

  if (toolName === ASK_USER_TOOL) {
    return type === "tool-call" ? [{ type: "question", ...readAgentQuestion(payload.args) }] : [];
  }

  if (HIDDEN_TOOLS.includes(toolName)) return [];

  if (type === "tool-call") return [{ type: "tool", name: toolName, status: "started" }];

  if (type === "tool-result" && payload.isError !== true) return translateToolResult(toolName, payload.result);

  if (type === "tool-result" || type === "tool-error") return [{ type: "tool", name: toolName, status: "failed" }];

  return [];
};

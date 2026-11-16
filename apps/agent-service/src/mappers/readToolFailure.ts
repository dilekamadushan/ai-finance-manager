import { PROVIDED_ARGUMENTS_MARKER } from "./constants.ts";
import type { ChunkLike } from "../agents/shared/types.ts";
import type { RejectedToolInput, ToolFailure } from "./types.ts";

const readErrorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

const isRejectedToolInput = (result: unknown): result is RejectedToolInput =>
  typeof result === "object" && result !== null && "error" in result && result.error === true;

/** A failed tool call in a stream chunk: the tool threw (an MCP tool's error too), or Mastra rejected its input. */
export const readToolFailure = ({ type, payload = {} }: ChunkLike): ToolFailure | null => {
  const toolName = String(payload.toolName ?? "");

  if (type === "tool-error") return { toolName, reason: readErrorMessage(payload.error) };

  if (type === "tool-result" && isRejectedToolInput(payload.result)) {
    const [reason = ""] = payload.result.message.split(PROVIDED_ARGUMENTS_MARKER);

    return { toolName, reason };
  }

  return null;
};

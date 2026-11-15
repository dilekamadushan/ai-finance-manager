import type { AgentStreamEvent } from "@spiich/shared";
import { SSE_DATA_PREFIX, SSE_EVENT_SEPARATOR, SSE_LINE_SEPARATOR } from "./constants.ts";
import type { ParsedEvents } from "./types.ts";

// One SSE block is "event: <type>\ndata: <json>"; the event is the JSON on the data line.
const readSseEvent = (block: string): AgentStreamEvent | null => {
  const dataLine = block.split(SSE_LINE_SEPARATOR).find((line) => line.startsWith(SSE_DATA_PREFIX));

  if (!dataLine) return null;

  return JSON.parse(dataLine.slice(SSE_DATA_PREFIX.length)) as AgentStreamEvent;
};

export const parseSseEvents = (buffer: string): ParsedEvents => {
  const dataBlocks = buffer.split(SSE_EVENT_SEPARATOR);
  const incompleteBlock = dataBlocks.pop() ?? "";
  const events = dataBlocks.map(readSseEvent).filter((event) => event !== null);

  return { events, incompleteBlock };
};

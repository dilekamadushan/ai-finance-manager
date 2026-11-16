import { SSE_DATA_PREFIX, SSE_EVENT_SEPARATOR, SSE_LINE_SEPARATOR } from "./constants.ts";
import type { ParsedSseEvents } from "./types.ts";

// One SSE block is "event: <type>\ndata: <json>"; the event is the JSON on the data line. A keep-alive has none.
const readSseEvent = <Event>(block: string): Event | null => {
  const dataLine = block.split(SSE_LINE_SEPARATOR).find((line) => line.startsWith(SSE_DATA_PREFIX));

  if (!dataLine) return null;

  return JSON.parse(dataLine.slice(SSE_DATA_PREFIX.length)) as Event;
};

export const parseSseEvents = <Event>(buffer: string): ParsedSseEvents<Event> => {
  const dataBlocks = buffer.split(SSE_EVENT_SEPARATOR);
  const incompleteBlock = dataBlocks.pop() ?? "";
  const events = dataBlocks.map((block) => readSseEvent<Event>(block)).filter((event) => event !== null);

  return { events, incompleteBlock };
};

import { parseSseEvents } from "./parseSseEvents.ts";

/** Hands each event of an SSE response to `onEvent` as it arrives; resolves when the server ends the stream. */
export const readSseStream = async <Event>(response: Response, onEvent: (event: Event) => void) => {
  if (!response.body) return;

  const streamReader = response.body.pipeThrough(new TextDecoderStream()).getReader();

  let pendingText = "";

  for (let textChunk = await streamReader.read(); !textChunk.done; textChunk = await streamReader.read()) {
    const parsedEventStream = parseSseEvents<Event>(pendingText + textChunk.value);

    pendingText = parsedEventStream.incompleteBlock;
    parsedEventStream.events.forEach(onEvent);
  }
};

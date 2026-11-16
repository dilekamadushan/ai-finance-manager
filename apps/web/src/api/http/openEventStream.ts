import type { LiveUpdateEvent } from "@spiich/shared";
import { readApiError } from "./readApiError.ts";
import { readSseStream } from "./readSseStream.ts";
import { sendRequest } from "./sendRequest.ts";
import type { EventStreamOptions } from "./types.ts";

/** Opens a stream of change notices and hands each to `onEvent`; resolves when the server closes it. */
export const openEventStream = async ({ path, onEvent, abortSignal }: EventStreamOptions) => {
  const response = await sendRequest(path, { signal: abortSignal });

  if (!response.ok) throw await readApiError(response);

  await readSseStream<LiveUpdateEvent>(response, onEvent);
};

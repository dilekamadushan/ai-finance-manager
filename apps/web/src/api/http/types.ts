import type { LiveUpdateEvent } from "@spiich/shared";

/** The complete events in a chunk of an SSE stream, and the start of the next one still arriving. */
export type ParsedSseEvents<Event> = { events: Event[]; incompleteBlock: string };

export type SseListener = { onEvent: (event: LiveUpdateEvent) => void; abortSignal: AbortSignal };

export type SseConnectionOptions = SseListener & { path: string };

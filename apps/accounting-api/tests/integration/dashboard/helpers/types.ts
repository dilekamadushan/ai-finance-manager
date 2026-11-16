export type TestEventStreamOptions = { url: string; token: string };

/** The event types received so far, in order; `close` ends the stream like a closed browser tab. */
export type TestEventStream = { eventTypes: string[]; close: () => void };

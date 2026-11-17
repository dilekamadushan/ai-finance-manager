export type TestSseConnectionOptions = { url: string; token: string };

/** The event types received so far, in order; `close` ends the stream like a closed browser tab. */
export type TestSseConnection = { eventTypes: string[]; close: () => void };

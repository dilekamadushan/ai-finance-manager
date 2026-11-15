export const CONVERSATIONS_PATH = "/agent/conversations";

/** Server-sent events are separated by a blank line; each carries its JSON on a "data: " line. */
export const SSE_EVENT_SEPARATOR = "\n\n";
export const SSE_DATA_PREFIX = "data: ";
export const SSE_LINE_SEPARATOR = "\n";

export const STREAM_CUT_OFF_MESSAGE = "The reply was cut off. Please try again.";

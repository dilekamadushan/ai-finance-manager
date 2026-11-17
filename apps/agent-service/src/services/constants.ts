/** A new conversation is titled with the start of its first message. */
export const TITLE_MAX_LENGTH = 60;

/** The sidebar shows the most recent conversations. */
export const CONVERSATION_LIST_LIMIT = 50;

export const CONVERSATION_NOT_FOUND = "Conversation not found";

export const ANOMALY_NOT_FOUND = "Alert not found";

export const MESSAGE_NOT_FOUND = "Message not found";

/** Why a run failed, as the run row keeps it: short and safe to show, never the raw error. */
export const ANOMALY_DETECTION_FAILURES = {
  timedOut: "Took longer than the time limit",
  recordsUnreadable: "Your records couldn't be read",
  stopped: "Stopped before it finished",
  noLookup: "Didn't look at the records",
  unexpected: "Something went wrong",
} as const;

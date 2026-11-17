import type { ToolStepText } from "./types.ts";

/** The status line for each tool: while it runs, once it is done, and when it failed. */
export const TOOL_STEP_TEXT: Record<string, ToolStepText> = {
  list_accounts: {
    started: "Looking up your accounts…",
    finished: "Looked up your accounts",
    failed: "Couldn't look up your accounts",
  },
  search_transactions: {
    started: "Checking earlier entries…",
    finished: "Checked earlier entries",
    failed: "Couldn't check earlier entries",
  },
  get_transaction: { started: "Reading the entry…", finished: "Read the entry", failed: "Couldn't read the entry" },
  create_draft_entry: { started: "Saving the draft…", finished: "Saved the draft", failed: "Couldn't save the draft" },
};

/** A finished step stays on the status line until the answer starts streaming. */
export const AFTER_TOOL_TEXT = ", writing the answer…";

export const THINKING_STATUS_TEXT = "Thinking…";

/** After the answer has streamed, while it is checked against the records. */
export const VERIFYING_STATUS_TEXT = "Checking against your records…";

export const CONVERSATION_ID_SEARCH_PARAM = "conversationId";

/** A question to fill in on a new chat, e.g. from "Ask about this report": /chat?question=… */
export const QUESTION_SEARCH_PARAM = "question";

export const CHAT_PATH = "/chat";

export const NEW_CHAT_THREAD_KEY = "new-chat";

export const HISTORY_SKELETON_ROWS: readonly (readonly string[])[] = [
  ["h-10 w-2/3"],
  ["ml-auto h-10 w-1/2"],
  ["h-16 w-3/4"],
];

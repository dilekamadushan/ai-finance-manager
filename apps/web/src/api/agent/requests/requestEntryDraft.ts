import { requestJson } from "../../http/requestJson.ts";
import type { AgentEntryReply } from "../types.ts";

// Placeholder contract until agent-service exists; will move to /agent/conversations/:id/messages.
export const requestEntryDraft = (text: string) =>
  requestJson<AgentEntryReply>("/agent/entry-drafts", { method: "POST", body: JSON.stringify({ text }) });

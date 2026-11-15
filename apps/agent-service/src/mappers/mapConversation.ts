import type { Conversation, ConversationType } from "@spiich/shared";
import type { StoredThread } from "../conversations/types.ts";

export const mapConversation = (thread: StoredThread): Conversation => ({
  id: thread.id,
  title: thread.title || null,
  type: (thread.metadata?.type as ConversationType | undefined) ?? "entry",
  createdAt: new Date(thread.createdAt).toISOString(),
  updatedAt: new Date(thread.updatedAt).toISOString(),
});

import type { Conversation, ConversationKind } from "@spiich/shared";
import type { StoredThread } from "../conversations/types.ts";

export const mapConversation = (thread: StoredThread): Conversation => ({
  id: thread.id,
  title: thread.title || null,
  kind: (thread.metadata?.kind as ConversationKind | undefined) ?? "entry",
  createdAt: new Date(thread.createdAt).toISOString(),
  updatedAt: new Date(thread.updatedAt).toISOString(),
});

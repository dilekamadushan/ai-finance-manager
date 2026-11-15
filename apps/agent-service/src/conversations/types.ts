import type { Memory } from "@mastra/memory";
import type { ConversationType } from "@spiich/shared";

export type StoredThread = NonNullable<Awaited<ReturnType<Memory["getThreadById"]>>>;

export type ConversationRef = { memory: Memory; userId: string; conversationId: string };

export type CreateConversationOptions = { memory: Memory; userId: string; conversationType: ConversationType };

export type TitleUpdate = { memory: Memory; thread: StoredThread; text: string };

export type StoredMessage = Awaited<ReturnType<Memory["recall"]>>["messages"][number];

export type StoredMessagePart = StoredMessage["content"]["parts"][number];

export type StoredToolInvocation = Extract<StoredMessagePart, { type: "tool-invocation" }>["toolInvocation"];

export type ListConversationsOptions = { memory: Memory; userId: string; conversationType?: ConversationType };

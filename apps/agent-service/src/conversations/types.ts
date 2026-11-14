import type { Memory } from "@mastra/memory";
import type { ConversationKind } from "@spiich/shared";

export type StoredThread = NonNullable<Awaited<ReturnType<Memory["getThreadById"]>>>;

export type ConversationRef = { memory: Memory; userId: string; conversationId: string };

export type CreateConversationOptions = { memory: Memory; userId: string; kind: ConversationKind };

export type TitleUpdate = { memory: Memory; thread: StoredThread; text: string };

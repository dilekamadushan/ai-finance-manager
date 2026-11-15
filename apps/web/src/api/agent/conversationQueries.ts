import { queryOptions } from "@tanstack/react-query";
import type { ConversationType } from "@spiich/shared";
import { fetchConversationMessages } from "./requests/fetchConversationMessages.ts";
import { fetchConversations } from "./requests/fetchConversations.ts";

/** Keys and fetchers for conversation reads; components call useQuery(conversationQueries.list("chat")). */
export const conversationQueries = {
  all: () => ["conversations"] as const,
  lists: () => [...conversationQueries.all(), "list"] as const,
  list: (conversationType: ConversationType) =>
    queryOptions({
      queryKey: [...conversationQueries.lists(), conversationType] as const,
      queryFn: () => fetchConversations(conversationType),
    }),
  messages: (conversationId: string) =>
    queryOptions({
      queryKey: [...conversationQueries.all(), "messages", conversationId] as const,
      queryFn: () => fetchConversationMessages(conversationId),
    }),
};

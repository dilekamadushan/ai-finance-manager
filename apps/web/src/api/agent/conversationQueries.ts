import { queryOptions } from "@tanstack/react-query";
import type { ConversationType } from "@spiich/shared";
import { ACCOUNT_SUGGESTIONS_STALE_TIME_MS } from "./constants.ts";
import { fetchAccountSuggestions } from "./requests/fetchAccountSuggestions.ts";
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
  // Never retried: each try is a model call, and the form works without it.
  accountSuggestions: (description: string) =>
    queryOptions({
      queryKey: [...conversationQueries.all(), "account-suggestions", description] as const,
      queryFn: ({ signal }) => fetchAccountSuggestions(description, signal),
      staleTime: ACCOUNT_SUGGESTIONS_STALE_TIME_MS,
      retry: false,
    }),
};

import { useMutation } from "@tanstack/react-query";
import type { ConversationType } from "@spiich/shared";
import { conversationQueries } from "../conversationQueries.ts";
import { startConversation } from "../requests/startConversation.ts";

export const useStartConversationMutation = () =>
  useMutation({
    mutationFn: (conversationType: ConversationType) => startConversation(conversationType),
    meta: { invalidates: [conversationQueries.lists()] },
  });

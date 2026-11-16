import { useMutation } from "@tanstack/react-query";
import { conversationQueries } from "../conversationQueries.ts";
import { startConversation } from "../requests/startConversation.ts";

export const useStartConversationMutation = () =>
  useMutation({ mutationFn: startConversation, meta: { invalidates: [conversationQueries.lists()] } });

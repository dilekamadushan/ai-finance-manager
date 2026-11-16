import { useMutation } from "@tanstack/react-query";
import { conversationQueries } from "../conversationQueries.ts";
import { streamAgentReply } from "../requests/streamAgentReply.ts";

// A reply titles a new conversation and moves it to the top of the list.
export const useStreamAgentReplyMutation = () =>
  useMutation({ mutationFn: streamAgentReply, meta: { invalidates: [conversationQueries.lists()] } });

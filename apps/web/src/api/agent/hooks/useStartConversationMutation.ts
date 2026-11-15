import { useMutation } from "@tanstack/react-query";
import { startConversation } from "../requests/startConversation.ts";

export const useStartConversationMutation = () => useMutation({ mutationFn: startConversation });

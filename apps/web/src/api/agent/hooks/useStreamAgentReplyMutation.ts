import { useMutation } from "@tanstack/react-query";
import { streamAgentReply } from "../requests/streamAgentReply.ts";

export const useStreamAgentReplyMutation = () => useMutation({ mutationFn: streamAgentReply });

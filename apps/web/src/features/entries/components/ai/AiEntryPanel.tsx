import { useCallback } from "react";
import { Sparkles } from "lucide-react";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { isUnavailableError } from "@/api/http/isUnavailableError.ts";
import { useAgentEntryChat } from "../../hooks/useAgentEntryChat.ts";
import { AiChatMessage } from "./AiChatMessage.tsx";
import { AiMessageInput } from "./AiMessageInput.tsx";
import { AiUnavailableNotice } from "./AiUnavailableNotice.tsx";

export const AiEntryPanel = () => {
  const { messages, sendMessageAndStreamReply, agentStatus, replyErrorMessage, requestError, isSending } =
    useAgentEntryChat();
  const isAiUnavailable = isUnavailableError(requestError);
  const lastMessage = messages.at(-1);

  // Returns whether the message was sent, so the input knows to clear itself.
  const submitMessage = useCallback(
    (messageText: string) => {
      if (!messageText.trim() || isSending) return false;

      void sendMessageAndStreamReply(messageText.trim());

      return true;
    },
    [sendMessageAndStreamReply, isSending]
  );

  return (
    <section aria-label="Add with AI" className="flex flex-col rounded-2xl border border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <Sparkles aria-hidden="true" className="size-4 text-accent-text" />
        <h2 className="text-base font-semibold">Add with AI</h2>
      </div>
      <div aria-live="polite" className="flex min-h-72 flex-col gap-3 p-5">
        {messages.length === 0 ? (
          <p className="text-sm text-text-muted">
            Describe a transaction, e.g. “Paid 12,000 kr office rent for December”.
          </p>
        ) : null}
        {messages.map((message, index) => (
          <AiChatMessage
            key={index}
            message={message}
            showOptions={message === lastMessage && !isSending}
            onChooseOption={submitMessage}
          />
        ))}
        {agentStatus ? (
          <p role="status" className="text-sm text-text-muted">
            {agentStatus}
          </p>
        ) : null}
        {isAiUnavailable ? <AiUnavailableNotice /> : null}
        {!isAiUnavailable && (requestError || replyErrorMessage) ? (
          <p role="alert" className="text-sm text-danger">
            {replyErrorMessage ?? getErrorMessage(requestError)}
          </p>
        ) : null}
      </div>
      <AiMessageInput isSending={isSending} onSubmitMessage={submitMessage} />
    </section>
  );
};

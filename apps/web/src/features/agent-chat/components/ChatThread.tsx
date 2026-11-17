import type { ChatThreadProps } from "../types.ts";
import { AiChatMessage } from "./AiChatMessage.tsx";
import { AiMessageInput } from "./AiMessageInput.tsx";

/** The messages, the agent's status line, errors and the input: the same chat for Add with AI and Ask AI. */
export const ChatThread = ({
  messages,
  conversationId,
  initialInputText,
  emptyHint,
  inputLabel,
  inputPlaceholder,
  agentStatus,
  errorMessage,
  notice,
  isSending,
  onSubmitMessage,
}: ChatThreadProps) => {
  const lastMessage = messages.at(-1);

  return (
    <>
      <div aria-live="polite" className="flex min-h-72 flex-1 flex-col gap-3 p-5">
        {messages.length === 0 ? <p className="text-sm text-text-muted">{emptyHint}</p> : null}
        {messages.map((message, index) => (
          <AiChatMessage
            key={index}
            message={message}
            conversationId={conversationId}
            showOptions={message === lastMessage && !isSending}
            onChooseOption={onSubmitMessage}
          />
        ))}
        {agentStatus ? (
          <p role="status" className="text-sm text-text-muted">
            {agentStatus}
          </p>
        ) : null}
        {notice}
        {errorMessage ? (
          <p role="alert" className="text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}
      </div>
      <AiMessageInput
        initialText={initialInputText}
        label={inputLabel}
        placeholder={inputPlaceholder}
        isSending={isSending}
        onSubmitMessage={onSubmitMessage}
      />
    </>
  );
};

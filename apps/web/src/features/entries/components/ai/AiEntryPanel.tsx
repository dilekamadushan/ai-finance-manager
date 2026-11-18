import { Link, useSearchParams } from "react-router";
import { AiUnavailableNotice, ChatThread } from "@/features/agent-chat/index.ts";
import { AiIcon } from "@/components/common/AiIcon.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { DESCRIPTION_SEARCH_PARAM } from "../../constants.ts";
import { useAgentEntryChat } from "../../hooks/useAgentEntryChat.ts";

const MANUAL_FORM_LINK = (
  <Button variant="secondary" size="sm" asChild className="self-start">
    <Link to="?mode=manual">Use the manual form</Link>
  </Button>
);

export const AiEntryPanel = () => {
  const { messages, conversationId, submitMessage, agentStatus, errorMessage, isAiUnavailable, isSending } =
    useAgentEntryChat();
  const [searchParams] = useSearchParams();

  return (
    <section aria-label="Add with AI" className="flex flex-col rounded-2xl border border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <AiIcon className="text-accent-text" isWorking={isSending} />
        <h2 className="text-base font-semibold">Add with AI</h2>
      </div>
      <ChatThread
        messages={messages}
        conversationId={conversationId}
        initialInputText={searchParams.get(DESCRIPTION_SEARCH_PARAM) ?? undefined}
        emptyHint="Describe a transaction, e.g. “Paid 12,000 kr office rent for December”."
        inputLabel="Describe a transaction"
        inputPlaceholder="Describe a transaction…"
        agentStatus={agentStatus}
        errorMessage={errorMessage}
        notice={isAiUnavailable ? <AiUnavailableNotice action={MANUAL_FORM_LINK} /> : null}
        isSending={isSending}
        onSubmitMessage={submitMessage}
      />
    </section>
  );
};

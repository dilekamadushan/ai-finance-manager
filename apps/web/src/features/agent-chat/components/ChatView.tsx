import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { CONVERSATION_ID_SEARCH_PARAM, NEW_CHAT_THREAD_KEY, QUESTION_SEARCH_PARAM } from "../constants.ts";
import type { OpenedChat } from "../types.ts";
import { ChatConversationLoader } from "./ChatConversationLoader.tsx";
import { ConversationList } from "./ConversationList.tsx";

/** Ask AI: earlier chats on the left, the open one on the right; the open chat is also in the URL. */
export const ChatView = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const conversationIdInUrl = searchParams.get(CONVERSATION_ID_SEARCH_PARAM);
  const questionInUrl = searchParams.get(QUESTION_SEARCH_PARAM) ?? undefined;
  // Opening a chat remounts the thread; the first message of a new chat only updates the URL.
  const [openedChat, setOpenedChat] = useState<OpenedChat>(() => ({
    key: conversationIdInUrl ?? NEW_CHAT_THREAD_KEY,
    conversationId: conversationIdInUrl,
  }));

  const openConversation = useCallback(
    (selectedId: string | null) => {
      setOpenedChat({ key: selectedId ?? crypto.randomUUID(), conversationId: selectedId });
      setSearchParams(selectedId ? { [CONVERSATION_ID_SEARCH_PARAM]: selectedId } : {});
    },
    [setSearchParams]
  );

  const showStartedConversation = useCallback(
    (startedId: string) => setSearchParams({ [CONVERSATION_ID_SEARCH_PARAM]: startedId }, { replace: true }),
    [setSearchParams]
  );

  return (
    <>
      <PageHeader
        title="Ask AI"
        description="Questions about your finances, answered from your records. Nothing is changed."
      />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="lg:w-64 lg:shrink-0">
          <ConversationList selectedId={conversationIdInUrl} onSelect={openConversation} />
        </div>
        <section
          aria-label="Chat"
          className="flex min-h-[32rem] min-w-0 flex-1 flex-col rounded-2xl border border-border bg-surface"
        >
          <ChatConversationLoader
            key={openedChat.key}
            openedConversationId={openedChat.conversationId}
            initialInputText={openedChat.conversationId ? undefined : questionInUrl}
            onConversationStarted={showStartedConversation}
          />
        </section>
      </div>
    </>
  );
};

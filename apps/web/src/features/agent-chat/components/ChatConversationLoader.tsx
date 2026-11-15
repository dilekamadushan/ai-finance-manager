import { useQuery } from "@tanstack/react-query";
import { conversationQueries } from "@/api/agent/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { HISTORY_SKELETON_ROWS } from "../constants.ts";
import type { ChatConversationLoaderProps } from "../types.ts";
import { ChatConversation } from "./ChatConversation.tsx";

/** Loads an opened chat's stored history, then hands it to the conversation; a new chat starts empty. */
export const ChatConversationLoader = ({
  openedConversationId,
  initialInputText,
  onConversationStarted,
}: ChatConversationLoaderProps) => {
  const history = useQuery({
    ...conversationQueries.messages(openedConversationId ?? ""),
    enabled: openedConversationId !== null,
  });

  if (openedConversationId && history.isPending) {
    return <SkeletonLayout label="Loading the conversation" rows={HISTORY_SKELETON_ROWS} className="p-5" />;
  }

  if (history.isError) {
    return (
      <ErrorState
        title="Couldn't load this conversation"
        description={getErrorMessage(history.error)}
        onRetry={() => void history.refetch()}
      />
    );
  }

  return (
    <ChatConversation
      openedConversationId={openedConversationId}
      initialMessages={history.data ?? []}
      initialInputText={initialInputText}
      onConversationStarted={onConversationStarted}
    />
  );
};

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { conversationQueries } from "@/api/agent/index.ts";
import { Button } from "@/components/primitives/Button.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { ConversationListProps } from "../types.ts";

export const ConversationList = ({ selectedId, onSelect }: ConversationListProps) => {
  const { data: conversations, isPending, isError } = useQuery(conversationQueries.list("chat"));

  return (
    <nav aria-label="Conversations" className="flex flex-col gap-2">
      <Button variant="secondary" className="justify-start" onClick={() => onSelect(null)}>
        <Plus aria-hidden="true" className="size-4" />
        New chat
      </Button>
      {isPending ? <p className="px-3 text-sm text-text-muted">Loading conversations…</p> : null}
      {isError ? <p className="px-3 text-sm text-danger">Couldn't load your conversations.</p> : null}
      <ul className="flex flex-col gap-1">
        {conversations?.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              aria-current={conversation.id === selectedId ? "true" : undefined}
              onClick={() => onSelect(conversation.id)}
              className={mergeClassNames(
                "w-full cursor-pointer truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-muted",
                conversation.id === selectedId && "bg-surface-muted font-medium"
              )}
            >
              {conversation.title ?? "New conversation"}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

import type { ReactNode } from "react";
import type {
  AgentResult,
  AgentStreamEvent,
  ChatMessage,
  ConversationType,
  FeedbackRating,
  JournalEntry,
} from "@spiich/shared";

export type ChangeReply = (reply: ChatMessage) => ChatMessage;

/** Where a chat keeps its messages: the entries store for Add with AI, local state for Ask AI. */
export type ChatMessageActions = {
  addMessage: (message: ChatMessage) => void;
  updateReply: (changeReply: ChangeReply) => void;
};

/** What a streamed event can change: the reply, the status line, the error, and (Add with AI only) the form. */
export type AgentEventActions = {
  updateReply: (changeReply: ChangeReply) => void;
  setAgentStatus: (agentStatus: string | null) => void;
  setReplyErrorMessage: (message: string | null) => void;
  onDraft?: (entry: JournalEntry) => void;
};

export type AgentChatOptions = ChatMessageActions & {
  conversationType: ConversationType;
  conversationId: string | null;
  onConversationStarted: (conversationId: string) => void;
  onDraft?: (entry: JournalEntry) => void;
};

/** `conversationId` lets a finished reply be rated; null before the first message started the conversation. */
export type AiChatMessageProps = {
  message: ChatMessage;
  conversationId: string | null;
  showOptions: boolean;
  onChooseOption: (option: string) => void;
};

/** `onSubmitMessage` returns whether the message was sent, so the input clears only then. */
export type AiMessageInputProps = {
  initialText?: string;
  label: string;
  placeholder: string;
  isSending: boolean;
  onSubmitMessage: (messageText: string) => boolean;
};

export type ChatThreadProps = {
  messages: ChatMessage[];
  conversationId: string | null;
  initialInputText?: string;
  emptyHint: string;
  inputLabel: string;
  inputPlaceholder: string;
  agentStatus: string | null;
  errorMessage: string | null;
  notice: ReactNode;
  isSending: boolean;
  onSubmitMessage: (messageText: string) => boolean;
};

export type AiUnavailableNoticeProps = { action?: ReactNode };

export type TransactionsResultProps = { result: Extract<AgentResult, { kind: "transactions" }> };

export type ReportResultProps = { result: Exclude<AgentResult, { kind: "transactions" }> };

export type ConversationListProps = { selectedId: string | null; onSelect: (conversationId: string | null) => void };

/** The chat the user opened: `key` remounts the thread, `conversationId` is null for a new chat. */
export type OpenedChat = { key: string; conversationId: string | null };

export type ChatConversationLoaderProps = {
  openedConversationId: string | null;
  initialInputText?: string;
  onConversationStarted: (conversationId: string) => void;
};

export type ChatConversationProps = ChatConversationLoaderProps & { initialMessages: ChatMessage[] };

export type ToolStatus = Extract<AgentStreamEvent, { type: "tool" }>["status"];

export type ToolStepText = Record<ToolStatus, string>;

/** One reply's rating: what was saved (from history, or null), and where to save a new one. */
export type MessageFeedbackProps = { conversationId: string; messageId: string; savedRating: FeedbackRating | null };

export type MessageFeedbackOptions = MessageFeedbackProps;

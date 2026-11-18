import { MarkdownText } from "@/components/common/MarkdownText.tsx";
import { VerificationWarning } from "@/components/common/VerificationWarning.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AiChatMessageProps } from "../types.ts";
import { MessageFeedback } from "./MessageFeedback.tsx";
import { ReportResult } from "./ReportResult.tsx";
import { TransactionsResult } from "./TransactionsResult.tsx";

/** One chat bubble: the AI's Markdown answer, the entries it found, answer buttons for an open question, and 👍 / 👎. */
export const AiChatMessage = ({ message, conversationId, showOptions, onChooseOption }: AiChatMessageProps) => (
  <div
    className={mergeClassNames(
      "flex max-w-[90%] flex-col gap-2 rounded-2xl px-3.5 py-3 text-sm",
      message.role === "user"
        ? "self-end rounded-br-sm bg-primary text-primary-fg"
        : "self-start rounded-bl-sm bg-surface-muted"
    )}
  >
    {message.role === "user" ? (
      <p className="whitespace-pre-wrap">{message.text}</p>
    ) : (
      <MarkdownText text={message.text} />
    )}
    {message.results.map((result, index) =>
      result.kind === "transactions" ? (
        <TransactionsResult key={index} result={result} />
      ) : (
        <ReportResult key={index} result={result} />
      )
    )}
    {showOptions && message.question ? (
      <div className="flex flex-wrap gap-2">
        {message.question.options.map((option) => (
          <Button
            key={option}
            variant="secondary"
            size="sm"
            className="rounded-full"
            onClick={() => onChooseOption(option)}
          >
            {option}
          </Button>
        ))}
      </div>
    ) : null}
    {message.verification ? <VerificationWarning verification={message.verification} /> : null}
    {message.role === "assistant" && message.id && conversationId ? (
      <MessageFeedback conversationId={conversationId} messageId={message.id} savedRating={message.feedback ?? null} />
    ) : null}
  </div>
);

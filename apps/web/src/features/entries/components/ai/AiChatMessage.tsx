import { Button } from "@/components/ui/Button.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AiChatMessageProps } from "../../types.ts";

/** One chat bubble; the agent's open question shows its answers as buttons. */
export const AiChatMessage = ({ message, showOptions, onChooseOption }: AiChatMessageProps) => (
  <div
    className={mergeClassNames(
      "flex max-w-[90%] flex-col gap-2 rounded-2xl px-3.5 py-3 text-sm whitespace-pre-wrap",
      message.role === "user"
        ? "self-end rounded-br-sm bg-primary text-primary-fg"
        : "self-start rounded-bl-sm bg-surface-muted"
    )}
  >
    <p>{message.text}</p>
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
  </div>
);

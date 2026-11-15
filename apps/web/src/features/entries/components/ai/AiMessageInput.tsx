import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import type { AiMessageInputProps } from "../../types.ts";

export const AiMessageInput = ({ isSending, onSubmitMessage }: AiMessageInputProps) => {
  const [inputText, setInputText] = useState("");

  return (
    <form
      className="mt-auto flex gap-2 border-t border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();

        if (onSubmitMessage(inputText)) setInputText("");
      }}
    >
      <label className="flex-1">
        <span className="sr-only">Describe a transaction</span>
        <input
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          placeholder="Describe a transaction…"
          className={fieldClassName}
        />
      </label>
      <Button type="submit" variant="accent" size="icon" aria-label="Send" disabled={isSending}>
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </form>
  );
};

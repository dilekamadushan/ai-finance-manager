import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { useRequestEntryDraft } from "@/api/agent/hooks/useRequestEntryDraft.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { isUnavailableError } from "@/api/http/isUnavailableError.ts";
import { Button } from "@/components/ui/Button.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { convertDraftToFormValues } from "../convertDraftToFormValues.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";

export const AiEntryPanel = () => {
  const [text, setText] = useState("");
  const messages = useEntryDraftStore((state) => state.messages);
  const addMessage = useEntryDraftStore((state) => state.addMessage);
  const applyDraft = useEntryDraftStore((state) => state.applyDraft);
  const requestDraft = useRequestEntryDraft();
  const aiDown = isUnavailableError(requestDraft.error);
  const lastMessage = messages.at(-1);
  const awaitingAnswer = lastMessage?.role === "assistant" && lastMessage.text.endsWith("?");
  const context = awaitingAnswer ? (messages.filter((message) => message.role === "user").at(-1)?.text ?? "") : "";

  const send = useCallback(
    (input: string) => {
      if (!input.trim()) return;

      addMessage({ role: "user", text: input, options: [] });

      requestDraft.mutate(`${context} ${input}`.trim(), {
        onSuccess: (reply) => {
          setText("");
          addMessage({ role: "assistant", text: reply.text, options: reply.type === "question" ? reply.options : [] });

          if (reply.type === "draft") applyDraft(convertDraftToFormValues(reply.draft), reply.reasoning);
        },
      });
    },
    [addMessage, applyDraft, context, requestDraft]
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
          <div
            key={index}
            className={mergeClassNames(
              "flex max-w-[90%] flex-col gap-2 rounded-2xl px-3.5 py-3 text-sm",
              message.role === "user"
                ? "self-end rounded-br-sm bg-primary text-primary-fg"
                : "self-start rounded-bl-sm bg-surface-muted"
            )}
          >
            <p>{message.text}</p>
            {message.options.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {message.options.map((option) => (
                  <Button
                    key={option}
                    variant="secondary"
                    size="sm"
                    className="rounded-full"
                    onClick={() => send(option)}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {requestDraft.isPending ? <p className="text-sm text-text-muted">Checking your accounts…</p> : null}
        {aiDown ? (
          <div role="alert" className="flex flex-col gap-2 rounded-lg bg-accent-soft p-3 text-sm text-accent-text">
            <p>
              <b>AI is unavailable right now.</b> Your text is kept. You can fill in the form yourself.
            </p>
            <Button variant="secondary" size="sm" asChild className="self-start">
              <Link to="?mode=manual">Use the manual form</Link>
            </Button>
          </div>
        ) : null}
        {requestDraft.isError && !aiDown ? (
          <p role="alert" className="text-sm text-danger">
            {getErrorMessage(requestDraft.error)}
          </p>
        ) : null}
      </div>
      <form
        className="mt-auto flex gap-2 border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Describe a transaction</span>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Describe a transaction…"
            className={fieldClassName}
          />
        </label>
        <Button type="submit" variant="accent" size="icon" aria-label="Send" disabled={requestDraft.isPending}>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </form>
    </section>
  );
};

import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { buildAiEntryPath } from "@/features/entries/index.ts";

/** Opens Add with AI with the description filled in; the user sends it there and checks the draft. */
export const AddWithAiCard = () => {
  const navigate = useNavigate();

  return (
    <form
      aria-labelledby="dashboard-add-with-ai"
      className="flex flex-col gap-2.5 rounded-xl border border-accent-soft bg-accent-soft p-5"
      onSubmit={(event) => {
        event.preventDefault();

        const description = String(new FormData(event.currentTarget).get("description") ?? "").trim();

        void navigate(buildAiEntryPath(description));
      }}
    >
      <h2
        id="dashboard-add-with-ai"
        className="flex items-center gap-2 font-display text-lg font-semibold text-accent-text"
      >
        <Sparkles aria-hidden="true" className="size-4" />
        Add with AI
      </h2>
      <label htmlFor="dashboard-entry-description" className="text-sm text-text-muted">
        Describe what happened; AI drafts the entry for you to check.
      </label>
      <input
        id="dashboard-entry-description"
        name="description"
        placeholder="e.g. Paid 12,000 kr office rent for December"
        className={fieldClassName}
      />
      <Button type="submit" variant="accent" className="self-end">
        Draft it
      </Button>
    </form>
  );
};

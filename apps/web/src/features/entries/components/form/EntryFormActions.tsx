import { Button } from "@/components/primitives/Button.tsx";
import type { EntryFormActionsProps } from "../../types.ts";

export const EntryFormActions = ({ isSaving, canPost, savedDraftNumber, onSaveDraft }: EntryFormActionsProps) => (
  <div className="flex flex-wrap items-center justify-end gap-3">
    {savedDraftNumber ? (
      <p className="text-sm text-text-muted">Saved as draft {savedDraftNumber}. Post it, or change it first.</p>
    ) : (
      <Button type="button" variant="secondary" disabled={isSaving} onClick={onSaveDraft}>
        Save as draft
      </Button>
    )}
    <Button type="submit" disabled={!canPost || isSaving}>
      {isSaving ? "Posting…" : "Post entry"}
    </Button>
  </div>
);

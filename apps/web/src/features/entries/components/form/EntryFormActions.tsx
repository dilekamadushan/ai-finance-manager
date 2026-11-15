import { Button } from "@/components/ui/Button.tsx";
import type { EntryFormActionsProps } from "../../types.ts";

export const EntryFormActions = ({ isSaving, canPost, onSaveDraft }: EntryFormActionsProps) => (
  <div className="flex flex-wrap justify-end gap-3">
    <Button type="button" variant="secondary" disabled={isSaving} onClick={onSaveDraft}>
      Save as draft
    </Button>
    <Button type="submit" disabled={!canPost || isSaving}>
      {isSaving ? "Posting…" : "Post entry"}
    </Button>
  </div>
);

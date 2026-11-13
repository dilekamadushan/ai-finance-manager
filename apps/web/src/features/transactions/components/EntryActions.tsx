import { useState } from "react";
import { toast } from "sonner";
import { usePostEntry } from "@/api/entries/hooks/usePostEntry.ts";
import { useReverseEntry } from "@/api/entries/hooks/useReverseEntry.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Button } from "@/components/ui/Button.tsx";
import type { EntryActionsProps } from "../types.ts";

export const EntryActions = ({ entry, onSelect }: EntryActionsProps) => {
  const [confirmingReverse, setConfirmingReverse] = useState(false);
  const postEntry = usePostEntry();
  const reverseEntry = useReverseEntry();

  if (entry.status === "draft") {
    return (
      <Button
        className="self-start"
        disabled={postEntry.isPending}
        onClick={() =>
          postEntry.mutate(
            { entryId: entry.id, idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: (posted) => toast.success(`Posted ${posted.number}`),
              onError: (error) => toast.error(getErrorMessage(error)),
            }
          )
        }
      >
        {postEntry.isPending ? "Posting…" : "Post entry"}
      </Button>
    );
  }

  if (entry.reversedById) return null;

  if (!confirmingReverse) {
    return (
      <Button variant="secondary" className="self-start" onClick={() => setConfirmingReverse(true)}>
        Reverse entry
      </Button>
    );
  }

  return (
    <div role="group" aria-label="Confirm reversal" className="flex flex-wrap items-center gap-3 text-sm">
      <span>Post an opposite entry dated today?</span>
      <Button
        variant="secondary"
        size="sm"
        disabled={reverseEntry.isPending}
        onClick={() =>
          reverseEntry.mutate(
            { entryId: entry.id, idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: (reversal) => {
                toast.success(`Reversed with ${reversal.number}`);
                onSelect(reversal.id);
              },
              onError: (error) => toast.error(getErrorMessage(error)),
              onSettled: () => setConfirmingReverse(false),
            }
          )
        }
      >
        {reverseEntry.isPending ? "Reversing…" : "Reverse"}
      </Button>
      <Button variant="ghost" size="sm" disabled={reverseEntry.isPending} onClick={() => setConfirmingReverse(false)}>
        Cancel
      </Button>
    </div>
  );
};

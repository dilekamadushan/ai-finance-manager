import { useState } from "react";
import { toast } from "sonner";
import { usePostEntryMutation } from "@/api/entries/hooks/usePostEntryMutation.ts";
import { useReverseEntryMutation } from "@/api/entries/hooks/useReverseEntryMutation.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Button } from "@/components/primitives/Button.tsx";
import type { EntryActionsProps } from "../types.ts";

export const EntryActions = ({ entry, onSelect }: EntryActionsProps) => {
  const [confirmingReverse, setConfirmingReverse] = useState(false);
  const postEntryMutation = usePostEntryMutation();
  const reverseEntryMutation = useReverseEntryMutation();

  if (entry.status === "draft") {
    return (
      <Button
        className="self-start"
        disabled={postEntryMutation.isPending}
        onClick={() =>
          postEntryMutation.mutate(
            { entryId: entry.id, idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: (posted) => toast.success(`Posted ${posted.number}`),
              onError: (error) => toast.error(getErrorMessage(error)),
            }
          )
        }
      >
        {postEntryMutation.isPending ? "Posting…" : "Post entry"}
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
        disabled={reverseEntryMutation.isPending}
        onClick={() =>
          reverseEntryMutation.mutate(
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
        {reverseEntryMutation.isPending ? "Reversing…" : "Reverse"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={reverseEntryMutation.isPending}
        onClick={() => setConfirmingReverse(false)}
      >
        Cancel
      </Button>
    </div>
  );
};

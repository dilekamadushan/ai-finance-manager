import { useState } from "react";
import { toast } from "sonner";
import { useArchiveAccountMutation, useRestoreAccountMutation } from "@/api/accounts/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Button } from "@/components/primitives/Button.tsx";
import type { ArchiveAccountProps } from "../../types.ts";

/** Archive hides the account from pickers but keeps its history; restore brings it back. Archiving asks first. */
export const ArchiveAccount = ({ account }: ArchiveAccountProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const archiveAccountMutation = useArchiveAccountMutation();
  const restoreAccountMutation = useRestoreAccountMutation();

  const callbacks = {
    onSuccess: () => toast.success(`${account.archived ? "Restored" : "Archived"} ${account.code} ${account.name}`),
    onError: (error: Error) => toast.error(getErrorMessage(error)),
    onSettled: () => setIsConfirming(false),
  };

  if (account.archived) {
    return (
      <Button
        variant="secondary"
        className="self-start"
        disabled={restoreAccountMutation.isPending}
        onClick={() =>
          restoreAccountMutation.mutate({ accountId: account.id, idempotencyKey: crypto.randomUUID() }, callbacks)
        }
      >
        {restoreAccountMutation.isPending ? "Restoring…" : "Restore account"}
      </Button>
    );
  }

  if (!isConfirming) {
    return (
      <Button variant="secondary" className="self-start" onClick={() => setIsConfirming(true)}>
        Archive account
      </Button>
    );
  }

  return (
    <div role="group" aria-label="Confirm archive" className="flex flex-wrap items-center gap-3 text-sm">
      <span>Hide it from new entries? Its history stays.</span>
      <Button
        variant="secondary"
        size="sm"
        disabled={archiveAccountMutation.isPending}
        onClick={() =>
          archiveAccountMutation.mutate({ accountId: account.id, idempotencyKey: crypto.randomUUID() }, callbacks)
        }
      >
        {archiveAccountMutation.isPending ? "Archiving…" : "Archive"}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setIsConfirming(false)}>
        Cancel
      </Button>
    </div>
  );
};

import { toast } from "sonner";
import {
  usePauseRecurringTransactionMutation,
  useResumeRecurringTransactionMutation,
} from "@/api/recurringTransactions/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Button } from "@/components/primitives/Button.tsx";
import type { PauseResumeProps } from "../../types.ts";

/** Paused recurring transactions save no drafts; resuming carries on from today and skips the runs missed meanwhile. */
const handleActionError = (error: Error) => toast.error(getErrorMessage(error));

export const PauseResumeRecurringTransaction = ({ recurringTransaction }: PauseResumeProps) => {
  const pauseRecurringTransactionMutation = usePauseRecurringTransactionMutation();
  const resumeRecurringTransactionMutation = useResumeRecurringTransactionMutation();

  if (recurringTransaction.status === "finished") return null;

  if (recurringTransaction.status === "paused") {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={resumeRecurringTransactionMutation.isPending}
        onClick={() =>
          resumeRecurringTransactionMutation.mutate(
            { recurringTransactionId: recurringTransaction.id, idempotencyKey: crypto.randomUUID() },
            {
              onSuccess: () => toast.success(`Resumed ${recurringTransaction.description}`),
              onError: handleActionError,
            }
          )
        }
      >
        {resumeRecurringTransactionMutation.isPending ? "Resuming…" : "Resume"}
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pauseRecurringTransactionMutation.isPending}
      onClick={() =>
        pauseRecurringTransactionMutation.mutate(
          { recurringTransactionId: recurringTransaction.id, idempotencyKey: crypto.randomUUID() },
          { onSuccess: () => toast.success(`Paused ${recurringTransaction.description}`), onError: handleActionError }
        )
      }
    >
      {pauseRecurringTransactionMutation.isPending ? "Pausing…" : "Pause"}
    </Button>
  );
};

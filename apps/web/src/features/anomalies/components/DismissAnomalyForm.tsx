import { useState } from "react";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { useDismissAnomalyMutation } from "@/api/anomalies/index.ts";
import { FormField } from "@/components/common/FormField.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { ANOMALY_NOTE_MAX_LENGTH } from "@spiich/shared";
import type { DismissAnomalyFormProps } from "../types.ts";

/** "Not an anomaly", with an optional note; the next check reads it and won't raise the same thing again. */
export const DismissAnomalyForm = ({ anomalyId, onCancel }: DismissAnomalyFormProps) => {
  const [note, setNote] = useState("");
  const dismissMutation = useDismissAnomalyMutation();

  return (
    <form
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface-muted p-3"
      onSubmit={(event) => {
        event.preventDefault();
        dismissMutation.mutate({ anomalyId, note: note.trim() });
      }}
    >
      <FormField label="Why is it fine? (optional)">
        <input
          className={fieldClassName}
          value={note}
          maxLength={ANOMALY_NOTE_MAX_LENGTH}
          placeholder="e.g. two shops that day"
          onChange={(event) => setNote(event.target.value)}
        />
      </FormField>
      {dismissMutation.isError ? (
        <p role="alert" className="text-sm text-danger">
          {getErrorMessage(dismissMutation.error)}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={dismissMutation.isPending}>
          Not an anomaly
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import type { ReportDateInputProps } from "../../types.ts";

/** A report's date; until one is picked it shows the date the report used, marked as the default. */
export const ReportDateInput = ({ label, value, usedValue, min, max, onChange }: ReportDateInputProps) => (
  <FormField label={value ? label : `${label} (default)`}>
    <input
      type="date"
      className={fieldClassName}
      value={value ?? usedValue ?? ""}
      min={min}
      max={max}
      onChange={(event) => onChange(event.target.value)}
    />
  </FormField>
);

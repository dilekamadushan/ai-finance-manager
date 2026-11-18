import { RECURRING_FREQUENCIES } from "@spiich/shared";
import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { FREQUENCY_LABELS } from "../../constants.ts";
import type { ScheduleFieldsProps } from "../../types.ts";

/** How often it repeats and, optionally, when it stops; the start date is the entry's date field. */
export const ScheduleFields = ({ form: { register, errors } }: ScheduleFieldsProps) => (
  <div className="grid gap-4 sm:grid-cols-2">
    <FormField label="Repeats" error={errors.frequency?.message}>
      <select className={fieldClassName} {...register("frequency")}>
        {RECURRING_FREQUENCIES.map((frequency) => (
          <option key={frequency} value={frequency}>
            {FREQUENCY_LABELS[frequency]}
          </option>
        ))}
      </select>
    </FormField>
    <FormField label="Ends on (optional)" error={errors.endDate?.message}>
      <input type="date" className={fieldClassName} aria-invalid={Boolean(errors.endDate)} {...register("endDate")} />
    </FormField>
  </div>
);

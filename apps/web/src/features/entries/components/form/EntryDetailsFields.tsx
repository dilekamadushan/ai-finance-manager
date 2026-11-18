import { BASE_CURRENCY, CURRENCIES } from "@spiich/shared";
import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import type { EntryFormBindingsProps } from "../../types.ts";

/** Date, description and currency: what applies to the whole entry. */
export const EntryDetailsFields = ({ form: { register, errors }, dateLabel = "Date" }: EntryFormBindingsProps) => (
  <div className="grid gap-4 sm:grid-cols-[10rem_minmax(0,1fr)_9rem]">
    <FormField label={dateLabel}>
      <input type="date" className={fieldClassName} aria-invalid={Boolean(errors.date)} {...register("date")} />
    </FormField>
    <FormField label="Description" error={errors.description?.message}>
      <input className={fieldClassName} aria-invalid={Boolean(errors.description)} {...register("description")} />
    </FormField>
    <FormField label="Currency">
      <select className={fieldClassName} {...register("currency")}>
        {CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code === BASE_CURRENCY ? `${code} (base)` : code}
          </option>
        ))}
      </select>
    </FormField>
  </div>
);

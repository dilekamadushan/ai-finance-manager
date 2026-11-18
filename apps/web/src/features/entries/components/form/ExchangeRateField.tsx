import { useWatch } from "react-hook-form";
import { BASE_CURRENCY } from "@spiich/shared";
import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { multiplyAmount } from "@/lib/money/multiplyAmount.ts";
import type { ExchangeRateFieldProps } from "../../types.ts";

/** Shown only for a foreign currency: the rate saved with the entry and the total it gives in the base currency. */
export const ExchangeRateField = ({ form: { control, register, errors }, debits }: ExchangeRateFieldProps) => {
  const currency = useWatch({ control, name: "currency" });
  const exchangeRate = useWatch({ control, name: "exchangeRate" });

  if (currency === BASE_CURRENCY) return null;

  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg bg-surface-muted p-4">
      <FormField label={`Exchange rate · 1 ${currency} in ${BASE_CURRENCY}`}>
        <input
          inputMode="decimal"
          className={fieldClassName}
          aria-invalid={Boolean(errors.exchangeRate)}
          {...register("exchangeRate")}
        />
      </FormField>
      <p className="pb-3 text-sm text-text-muted">
        {errors.exchangeRate?.message ??
          `Saved with the entry. Total ≈ ${formatMoney(multiplyAmount(debits, exchangeRate))} in ${BASE_CURRENCY}.`}
      </p>
    </div>
  );
};

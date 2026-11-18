import { useQuery } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { BASE_CURRENCY } from "@spiich/shared";
import { exchangeRateQueries } from "@/api/exchangeRates/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { formatPlainAmount } from "@/lib/money/formatPlainAmount.ts";
import { getAmountSign } from "@/lib/money/getAmountSign.ts";
import { multiplyAmount } from "@/lib/money/multiplyAmount.ts";
import type { ExchangeRateFieldProps } from "../../types.ts";

/** Shown only for a foreign currency: the stored rate the entry will be saved with, and its total in the base currency. */
export const ExchangeRateField = ({ form: { control }, debits }: ExchangeRateFieldProps) => {
  const currency = useWatch({ control, name: "currency" });
  const date = useWatch({ control, name: "date" });
  const isForeign = currency !== BASE_CURRENCY;
  const exchangeRateQuery = useQuery({
    ...exchangeRateQueries.latest({ currency, date }),
    enabled: isForeign && Boolean(date),
  });

  if (!isForeign) return null;

  const exchangeRate = exchangeRateQuery.data;
  const hasAmounts = getAmountSign(debits) > 0;

  return (
    <div role="status" className="flex flex-col gap-1 rounded-lg bg-surface-muted p-4 text-sm">
      {exchangeRateQuery.isError && <p className="text-danger">{getErrorMessage(exchangeRateQuery.error)}</p>}
      {!exchangeRate && !exchangeRateQuery.isError && <p className="text-text-muted">Finding the {currency} rate…</p>}
      {exchangeRate && (
        <>
          <p className="font-medium">
            1 {currency} = {formatPlainAmount(exchangeRate.rate)} {exchangeRate.baseCurrency}
          </p>
          <p className="text-text-muted">
            Stored rate from {formatEntryDate(exchangeRate.effectiveDate)}, saved with the entry.
            {hasAmounts &&
              ` ${formatMoney(debits, currency)} ≈ ${formatMoney(multiplyAmount(debits, exchangeRate.rate))}.`}
          </p>
        </>
      )}
    </div>
  );
};

import type { Account } from "@spiich/shared";
import { DEBIT_NORMAL_ACCOUNT_TYPES } from "@spiich/shared";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { isValidAmount } from "@/lib/money/isValidAmount.ts";
import { normalizeAmount } from "@/lib/money/normalizeAmount.ts";

type LineEffectProps = { account: Account | undefined; debit: string; credit: string };

/** Plain-language effect of one line, e.g. "Rent ↑ $2,000.00", so users needn't think in debits and credits. */
export const LineEffect = ({ account, debit, credit }: LineEffectProps) => {
  const amount = debit || credit;
  if (!account || !amount || !isValidAmount(amount)) return null;
  const increases = DEBIT_NORMAL_ACCOUNT_TYPES.includes(account.type) === Boolean(debit);
  return (
    <span className="text-xs text-text-muted">
      {account.name} {increases ? "↑" : "↓"} {formatMoney(normalizeAmount(amount))}
      <span className="sr-only">{increases ? " goes up" : " goes down"}</span>
    </span>
  );
};

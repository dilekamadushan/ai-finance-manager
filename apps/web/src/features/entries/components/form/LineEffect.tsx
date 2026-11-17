import { getNormalSide } from "@spiich/shared";
import { ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { isValidAmount } from "@/lib/money/isValidAmount.ts";
import { normalizeAmount } from "@/lib/money/normalizeAmount.ts";
import type { LineEffectProps } from "../../types.ts";

/** The chosen account's type, then what the amount does to it: "Expense · Office rent ↑ SEK 2,000.00". */
export const LineEffect = ({ account, debit, credit }: LineEffectProps) => {
  const amount = debit || credit;

  if (!account) return null;

  if (!amount || !isValidAmount(amount)) {
    return <span className="text-xs text-text-muted">{ACCOUNT_TYPE_LABELS[account.type]}</span>;
  }

  const increases = (getNormalSide(account.type) === "debit") === Boolean(debit);

  return (
    <span className="text-xs text-text-muted">
      {ACCOUNT_TYPE_LABELS[account.type]} · {account.name} {increases ? "↑" : "↓"}{" "}
      {formatMoney(normalizeAmount(amount))}
      <span className="sr-only">{increases ? " goes up" : " goes down"}</span>
    </span>
  );
};

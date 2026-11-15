import { AlertTriangle, Check, Info } from "lucide-react";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { BalanceStatusProps } from "../../types.ts";

const STATUS_CLASS_NAME = "flex items-center gap-2.5 rounded-lg p-3 text-sm";

export const BalanceStatus = ({ debits, credits, difference, hasAmounts, isBalanced }: BalanceStatusProps) => {
  if (!hasAmounts) {
    return (
      <p aria-live="polite" className={mergeClassNames(STATUS_CLASS_NAME, "bg-surface-muted text-text-muted")}>
        <Info aria-hidden="true" className="size-4" />
        <span>Enter the amounts. Debits must equal credits before you can post.</span>
      </p>
    );
  }

  if (isBalanced) {
    return (
      <p aria-live="polite" className={mergeClassNames(STATUS_CLASS_NAME, "bg-info-soft text-info-text")}>
        <Check aria-hidden="true" className="size-4" />
        <span>
          <b>Balanced.</b> Debits equal credits.
        </span>
      </p>
    );
  }

  return (
    <p aria-live="polite" className={mergeClassNames(STATUS_CLASS_NAME, "bg-accent-soft text-accent-text")}>
      <AlertTriangle aria-hidden="true" className="size-4" />
      <span>
        <b>Out of balance by {formatMoney(difference)}.</b> Debits {formatMoney(debits)} · Credits{" "}
        {formatMoney(credits)}
      </span>
    </p>
  );
};

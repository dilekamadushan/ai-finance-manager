import Big from "big.js";
import { Check, AlertTriangle } from "lucide-react";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import type { BalanceCheckProps } from "../../types.ts";

/** Whether the report's two sides agree: debits and credits, or assets and liabilities plus equity. */
export const BalanceCheck = ({ difference }: BalanceCheckProps) => {
  if (Big(difference).eq(0)) {
    return (
      <p className="mt-3 flex items-center gap-2 text-sm text-info-text">
        <Check aria-hidden="true" className="size-4" />
        Balanced
      </p>
    );
  }

  return (
    <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-danger">
      <AlertTriangle aria-hidden="true" className="size-4" />
      Out of balance by {formatMoney(Big(difference).abs().toString())}
    </p>
  );
};

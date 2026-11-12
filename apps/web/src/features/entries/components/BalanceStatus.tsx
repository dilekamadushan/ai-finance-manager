import { AlertTriangle, Check } from "lucide-react";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { cn } from "@/lib/cn.ts";

type BalanceStatusProps = { debits: string; credits: string; difference: string; isBalanced: boolean };

export const BalanceStatus = ({ debits, credits, difference, isBalanced }: BalanceStatusProps) => (
  <p
    aria-live="polite"
    className={cn(
      "flex items-center gap-2.5 rounded-lg p-3 text-sm",
      isBalanced ? "bg-info-soft text-info-text" : "bg-accent-soft text-accent-text"
    )}
  >
    {isBalanced ? (
      <Check aria-hidden="true" className="size-4" />
    ) : (
      <AlertTriangle aria-hidden="true" className="size-4" />
    )}
    {isBalanced ? (
      <span>
        <b>Balanced.</b> Debits equal credits.
      </span>
    ) : (
      <span>
        <b>Out of balance by {formatMoney(difference)}.</b> Debits {formatMoney(debits)} · Credits{" "}
        {formatMoney(credits)}
      </span>
    )}
  </p>
);

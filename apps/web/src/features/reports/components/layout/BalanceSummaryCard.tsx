import Big from "big.js";
import { AlertTriangle, Check } from "lucide-react";
import type { BalanceSummaryCardProps } from "../../types.ts";

/** The report's check in one line: debits equal credits, or assets equal liabilities plus equity. */
export const BalanceSummaryCard = ({ title, statement, difference }: BalanceSummaryCardProps) => {
  const isBalanced = Big(difference).eq(0);
  const Icon = isBalanced ? Check : AlertTriangle;

  return (
    <section aria-label={title} className="flex flex-col gap-2 rounded-2xl bg-primary p-5 text-primary-fg">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon aria-hidden="true" className="size-5" />
        {isBalanced ? title : "Out of balance"}
      </h2>
      <p className="text-sm opacity-90">{statement}</p>
    </section>
  );
};

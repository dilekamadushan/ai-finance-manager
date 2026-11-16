import { Link } from "react-router";
import { formatSignedMoney } from "@/lib/money/formatSignedMoney.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import type { BalanceRowProps } from "../../types.ts";

const ROW_CLASS_NAME = "flex min-h-10 items-center justify-between gap-3 border-t border-surface-muted py-1 text-sm";

/** An account's balance today and its change this month; it opens the account's ledger. */
export const BalanceRow = ({ label, balance, change, to }: BalanceRowProps) => {
  const figures = (
    <>
      <span className="min-w-0 break-words">{label}</span>
      <span className="flex shrink-0 flex-col items-end tabular-nums">
        <span className="font-semibold">{formatWholeMoney(balance)}</span>
        <span className="text-xs text-text-muted">{formatSignedMoney(change)}</span>
      </span>
    </>
  );

  if (!to) return <div className={ROW_CLASS_NAME}>{figures}</div>;

  return (
    <Link to={to} className={`${ROW_CLASS_NAME} hover:bg-surface-muted`}>
      {figures}
    </Link>
  );
};

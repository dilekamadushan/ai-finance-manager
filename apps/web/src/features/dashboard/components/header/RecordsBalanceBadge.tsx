import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS } from "@/features/reports/index.ts";
import { getAmountSign } from "@/lib/money/getAmountSign.ts";

/** Green while total debits equal total credits; otherwise a link to the trial balance showing the gap. */
export const RecordsBalanceBadge = () => {
  const { data: trialBalance } = useQuery(reportQueries.trialBalance());

  if (!trialBalance) return null;

  if (getAmountSign(trialBalance.difference) === 0) {
    return (
      <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-success-soft px-3 text-sm font-semibold text-success">
        <CheckCircle2 aria-hidden="true" className="size-4" />
        Records balance: debits = credits
      </span>
    );
  }

  return (
    <Link
      to={REPORT_PATHS.trialBalance}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-danger-soft px-3 text-sm font-semibold text-danger"
    >
      <AlertTriangle aria-hidden="true" className="size-4" />
      Records don't balance: off by <Money amount={trialBalance.difference} />
    </Link>
  );
};

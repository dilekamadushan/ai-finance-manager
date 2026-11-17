import { AiIcon } from "@/components/common/AiIcon.tsx";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { buildChatQuestionPath } from "@/features/agent-chat/index.ts";
import { ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { getAmountSign } from "@/lib/money/getAmountSign.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { getAbsoluteAmount } from "@/lib/money/getAbsoluteAmount.ts";
import { BIGGEST_CHANGE_QUESTION } from "../constants.ts";

/** The revenue or expense account that moved most against the same days of last month. */
export const BiggestChangeBanner = () => {
  const { data: summary } = useQuery(dashboardQueries.summary());

  const biggestChange = summary?.biggestChange;

  if (!biggestChange) return null;

  const direction = getAmountSign(biggestChange.change) > 0 ? "up" : "down";

  return (
    <section
      aria-label="Biggest change"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 text-sm"
    >
      <p>
        <b>Biggest change this month:</b> {biggestChange.name} ({ACCOUNT_TYPE_LABELS[biggestChange.type].toLowerCase()})
        is {direction} {formatWholeMoney(getAbsoluteAmount(biggestChange.change))} on the same days last month (
        {formatWholeMoney(biggestChange.previous)} → {formatWholeMoney(biggestChange.amount)}).
      </p>
      <Link
        to={buildChatQuestionPath(BIGGEST_CHANGE_QUESTION.replace("{account}", biggestChange.name))}
        className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap text-link"
      >
        <AiIcon />
        Ask AI about this →
      </Link>
    </section>
  );
};

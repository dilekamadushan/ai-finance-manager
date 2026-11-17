import { useQuery } from "@tanstack/react-query";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { formatShortPeriod } from "@/lib/dates/formatShortPeriod.ts";
import { KEY_FIGURES, TREND_MONTHS } from "../../constants.ts";
import { formatLastMonthEnd } from "../../utils/formatLastMonthEnd.ts";
import { KeyFigureCard } from "./KeyFigureCard.tsx";

/** Cash, revenue, expenses and net income this month so far, each with its change and a six-month sparkline. */
export const KeyFigures = () => {
  const { data: summary, isPending, isError } = useQuery(dashboardQueries.summary());
  const { data: trends } = useQuery(dashboardQueries.trends(TREND_MONTHS));

  const period = summary?.period;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {KEY_FIGURES.map((config) => {
        let comparedWith = "";

        if (period) {
          comparedWith = config.comparesWithMonthEnd
            ? formatLastMonthEnd(period.from)
            : formatShortPeriod(period.compareFrom, period.compareTo);
        }

        return (
          <KeyFigureCard
            key={config.key}
            config={config}
            figure={summary?.keyFigures[config.key]}
            comparedWith={comparedWith}
            months={trends?.months}
            isPending={isPending}
            isError={isError}
          />
        );
      })}
    </div>
  );
};

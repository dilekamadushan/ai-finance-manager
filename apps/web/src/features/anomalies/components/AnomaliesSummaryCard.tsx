import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { anomalyQueries } from "@/api/anomalies/index.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { ALERTS_PATH, SELECTED_SEARCH_PARAM, SEVERITY_STYLES, SUMMARY_ALERT_COUNT } from "../constants.ts";
import { useAnomalyDetection } from "../hooks/useAnomalyDetection.ts";
import { LastChecked } from "./LastChecked.tsx";

/** The dashboard's small alerts card: how many are open, the newest few, and a way to the Alerts page. */
export const AnomaliesSummaryCard = () => {
  const { data: anomalyList, isError } = useQuery(anomalyQueries.list("open"));
  const { isChecking, lastCheckFailed } = useAnomalyDetection();

  const openAnomalies = anomalyList?.items ?? [];

  return (
    <section
      aria-labelledby="alerts-summary-title"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 id="alerts-summary-title" className="font-display text-base font-bold">
          Alerts
        </h2>
        {openAnomalies.length > 0 ? (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-fg">
            {openAnomalies.length} open
          </span>
        ) : null}
      </header>
      {isError ? <p className="text-sm text-text-muted">Alerts can't be loaded right now.</p> : null}
      {anomalyList && openAnomalies.length === 0 ? (
        <p className="text-sm text-text-muted">Nothing unusual in your recent records.</p>
      ) : null}
      <ul className="flex flex-col gap-1">
        {openAnomalies.slice(0, SUMMARY_ALERT_COUNT).map((anomaly) => (
          <li key={anomaly.id}>
            <Link
              to={`${ALERTS_PATH}?${SELECTED_SEARCH_PARAM}=${anomaly.id}`}
              className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm hover:bg-surface-muted"
            >
              <span
                aria-label={`${SEVERITY_STYLES[anomaly.severity].label} severity`}
                className={mergeClassNames(
                  "size-2.5 shrink-0 rounded-full",
                  SEVERITY_STYLES[anomaly.severity].className
                )}
              />
              <span className="truncate">{anomaly.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <footer className="flex flex-col gap-2">
        <LastChecked
          lastCheckedAt={anomalyList?.lastCheckedAt ?? null}
          lastCheckFailed={lastCheckFailed}
          isChecking={isChecking}
        />
        <Link to={ALERTS_PATH} className="text-sm font-medium text-link">
          View all alerts →
        </Link>
      </footer>
    </section>
  );
};

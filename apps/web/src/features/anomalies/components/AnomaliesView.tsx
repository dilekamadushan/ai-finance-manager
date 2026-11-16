import { useQuery } from "@tanstack/react-query";
import { anomalyQueries } from "@/api/anomalies/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { ALERTS_SKELETON_ROWS } from "../constants.ts";
import { useAnomalyCheck } from "../hooks/useAnomalyCheck.ts";
import { useAnomalyFilters } from "../hooks/useAnomalyFilters.ts";
import { useRefetchWhenCheckEnds } from "../hooks/useRefetchWhenCheckEnds.ts";
import { AnomalyItem } from "./AnomalyItem.tsx";
import { CheckNowButton } from "./CheckNowButton.tsx";
import { LastChecked } from "./LastChecked.tsx";
import { StatusFilter } from "./StatusFilter.tsx";

/** The Alerts page: every alert with its status filter, "Check now", and each alert opening to show why. */
export const AnomaliesView = () => {
  const { status, selectedId, setStatus } = useAnomalyFilters();
  const { data: anomalyList, isPending, isError, error, refetch } = useQuery(anomalyQueries.list(status));
  const { isChecking, lastCheckFailed, startCheck, startError } = useAnomalyCheck();

  useRefetchWhenCheckEnds(isChecking, refetch);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Alerts"
        description="Transactions the AI thinks you should look at: possible duplicates, unusual amounts and patterns."
        actions={<CheckNowButton isChecking={isChecking} onCheck={startCheck} />}
      />
      {startError ? (
        <p role="alert" className="text-sm text-danger">
          {getErrorMessage(startError)}
        </p>
      ) : null}
      <section aria-label="Alerts" className="rounded-xl border border-border bg-surface">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <StatusFilter status={status} onChange={setStatus} />
          <LastChecked lastCheckedAt={anomalyList?.lastCheckedAt ?? null} lastCheckFailed={lastCheckFailed} />
        </header>
        {isPending ? <SkeletonLayout label="Loading alerts" rows={ALERTS_SKELETON_ROWS} className="p-4" /> : null}
        {isError ? (
          <ErrorState title="Couldn't load the alerts" description={getErrorMessage(error)} onRetry={() => refetch()} />
        ) : null}
        {anomalyList && anomalyList.items.length === 0 ? (
          <p className="px-4 py-6 text-sm text-text-muted">No alerts here.</p>
        ) : null}
        {anomalyList && anomalyList.items.length > 0 ? (
          <ul aria-label="Alerts list">
            {anomalyList.items.map((anomaly) => (
              <AnomalyItem key={anomaly.id} anomaly={anomaly} isInitiallyOpen={anomaly.id === selectedId} />
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
};

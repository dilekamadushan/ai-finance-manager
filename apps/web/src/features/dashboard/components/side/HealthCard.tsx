import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { DRAFTS_PATH } from "../../constants.ts";
import { describeRunway } from "../../utils/describeRunway.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";
import { HealthTile } from "./HealthTile.tsx";

/** Runway and margin over the last six whole months, what is owed either way, and drafts still to post. */
export const HealthCard = () => {
  const { data: summary, isPending, isError } = useQuery(dashboardQueries.summary());

  const health = summary?.health;

  return (
    <DashboardCard title="Health">
      <CardStatus label="health" isPending={isPending} isError={isError}>
        {health ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <HealthTile label="Runway" {...describeRunway(health)} />
              <HealthTile
                label="Profit margin"
                value={health.profitMarginPercent === null ? "—" : `${health.profitMarginPercent}%`}
                note="last 6 months"
              />
              <HealthTile
                label="Owed to you"
                value={formatWholeMoney(health.owedToYou)}
                note="customers' unpaid invoices"
              />
              <HealthTile label="You owe" value={formatWholeMoney(health.youOwe)} note="bills, card and loans" />
            </div>
            <Link
              to={DRAFTS_PATH}
              className="flex min-h-11 items-center justify-between rounded-lg border border-border px-3 text-sm hover:bg-surface-muted"
            >
              <span>Drafts waiting to post</span>
              <span className="flex items-center gap-1 font-semibold">
                {health.draftCount}
                <ChevronRight aria-hidden="true" className="size-4 text-text-muted" />
              </span>
            </Link>
          </>
        ) : null}
      </CardStatus>
    </DashboardCard>
  );
};

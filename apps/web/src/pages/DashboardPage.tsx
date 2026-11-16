import { PageHeader } from "@/components/common/PageHeader.tsx";
import { AnomaliesSummaryCard } from "@/features/anomalies/index.ts";

/** Key figures, the cash chart and recent activity go in the wide column; alerts sit beside them. */
export const DashboardPage = () => (
  <div className="flex flex-col gap-6">
    <PageHeader title="Dashboard" description="What needs your attention in your records." />
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2" />
      <aside aria-label="Alerts summary" className="flex flex-col gap-6">
        <AnomaliesSummaryCard />
      </aside>
    </div>
  </div>
);

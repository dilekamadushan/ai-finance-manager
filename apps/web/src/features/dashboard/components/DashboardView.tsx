import { PageHeader } from "@/components/common/PageHeader.tsx";
import { AnomaliesSummaryCard } from "@/features/anomalies/index.ts";
import { useLedgerLiveUpdates } from "../hooks/useLedgerLiveUpdates.ts";
import { AccountsAtAGlance } from "./accounts/AccountsAtAGlance.tsx";
import { BiggestChangeBanner } from "./BiggestChangeBanner.tsx";
import { CashAtMonthEndCard } from "./cash/CashAtMonthEndCard.tsx";
import { TopExpensesCard } from "./expenses/TopExpensesCard.tsx";
import { RecordsBalanceBadge } from "./header/RecordsBalanceBadge.tsx";
import { KeyFigures } from "./keyFigures/KeyFigures.tsx";
import { AddWithAiCard } from "./side/AddWithAiCard.tsx";
import { HealthCard } from "./side/HealthCard.tsx";
import { RecentActivityCard } from "./side/RecentActivityCard.tsx";
import { YearToDateCard } from "./side/YearToDateCard.tsx";
import { TrendsCard } from "./trends/TrendsCard.tsx";

/** An overview of all accounts: key figures on top, trends and balances in the wide column, alerts beside them. */
export const DashboardView = () => {
  useLedgerLiveUpdates();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="What is going on across your accounts this month."
        actions={<RecordsBalanceBadge />}
      />
      <KeyFigures />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <BiggestChangeBanner />
          <TrendsCard />
          <AccountsAtAGlance />
          <div className="grid gap-6 md:grid-cols-2">
            <CashAtMonthEndCard />
            <TopExpensesCard />
          </div>
        </div>
        <aside aria-label="Alerts, health and activity" className="flex min-w-0 flex-col gap-6">
          <AnomaliesSummaryCard />
          <HealthCard />
          <YearToDateCard />
          <RecentActivityCard />
          <AddWithAiCard />
        </aside>
      </div>
    </div>
  );
};

import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { REPORT_PATHS, REPORT_QUESTIONS } from "../../constants.ts";
import { useReportSearch } from "../../hooks/useReportSearch.ts";
import { formatReportPeriod } from "../../utils/formatReportPeriod.ts";
import { AskAboutReport } from "../layout/AskAboutReport.tsx";
import { AsideCard } from "../layout/AsideCard.tsx";
import { BalanceSummaryCard } from "../layout/BalanceSummaryCard.tsx";
import { ReportDateInput } from "../layout/ReportDateInput.tsx";
import { ReportPageLayout } from "../layout/ReportPageLayout.tsx";
import { ReportPanel } from "../layout/ReportPanel.tsx";
import { ReportStatus } from "../layout/ReportStatus.tsx";
import { TrialBalanceTable } from "./TrialBalanceTable.tsx";

export const TrialBalanceReport = () => {
  const { search, setSearchValues } = useReportSearch();
  const { data: trialBalance, isPending, isError, error, refetch } = useQuery(reportQueries.trialBalance(search.asOf));

  return (
    <ReportPageLayout
      title="Trial balance"
      crumbs={[{ label: "Reports", to: REPORT_PATHS.overview }, { label: "Trial balance" }]}
      filters={
        <ReportDateInput
          label="As of"
          value={search.asOf}
          usedValue={trialBalance?.asOf}
          onChange={(asOf) => setSearchValues({ asOf })}
        />
      }
      aside={
        <>
          {trialBalance ? (
            <BalanceSummaryCard
              title="In balance"
              statement={`Debits ${formatMoney(trialBalance.totalDebits)} = Credits ${formatMoney(trialBalance.totalCredits)}`}
              difference={trialBalance.difference}
            />
          ) : null}
          <AsideCard title="How to read this">
            <p className="text-text-muted">
              Every posted entry adds equal debits and credits, so the two totals always match. Foreign-currency lines
              are converted at the rate saved on each entry.
            </p>
          </AsideCard>
          <AskAboutReport questions={REPORT_QUESTIONS.trialBalance} />
        </>
      }
    >
      <ReportPanel
        title="Every account's balance"
        subtitle={trialBalance ? `${formatReportPeriod(trialBalance)}, in ${trialBalance.currency}` : undefined}
      >
        <ReportStatus
          label="trial balance"
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
        >
          {trialBalance ? (
            <TrialBalanceTable
              report={trialBalance}
              ledgerQuery={{ via: "trial-balance", to: trialBalance.asOf }}
              showBalanceCheck={false}
            />
          ) : null}
        </ReportStatus>
      </ReportPanel>
    </ReportPageLayout>
  );
};

import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { REPORT_PATHS, REPORT_QUESTIONS } from "../../constants.ts";
import { useReportSearch } from "../../hooks/useReportSearch.ts";
import { formatReportPeriod } from "../../utils/formatReportPeriod.ts";
import { AskAboutReport } from "../layout/AskAboutReport.tsx";
import { BalanceSheetTable } from "./BalanceSheetTable.tsx";
import { BalanceSummaryCard } from "../layout/BalanceSummaryCard.tsx";
import { ReportDateInput } from "../layout/ReportDateInput.tsx";
import { ReportPageLayout } from "../layout/ReportPageLayout.tsx";
import { ReportPanel } from "../layout/ReportPanel.tsx";
import { ReportStatus } from "../layout/ReportStatus.tsx";

export const BalanceSheetReport = () => {
  const { search, setSearchValues } = useReportSearch();
  const { data: balanceSheet, isPending, isError, error, refetch } = useQuery(reportQueries.balanceSheet(search.asOf));

  return (
    <ReportPageLayout
      title="Balance sheet"
      crumbs={[{ label: "Reports", to: REPORT_PATHS.overview }, { label: "Balance sheet" }]}
      filters={
        <ReportDateInput
          label="As of"
          value={search.asOf}
          usedValue={balanceSheet?.asOf}
          onChange={(asOf) => setSearchValues({ asOf })}
        />
      }
      aside={
        <>
          {balanceSheet ? (
            <BalanceSummaryCard
              title="Assets = liabilities + equity"
              statement={`Assets ${formatMoney(balanceSheet.assets.total)} = Liabilities ${formatMoney(balanceSheet.liabilities.total)} + Equity ${formatMoney(balanceSheet.totalEquity)}`}
              difference={balanceSheet.difference}
            />
          ) : null}
          <AskAboutReport questions={REPORT_QUESTIONS.balanceSheet} />
        </>
      }
    >
      <ReportPanel
        title="What the business owns and owes"
        subtitle={balanceSheet ? `${formatReportPeriod(balanceSheet)}, in ${balanceSheet.currency}` : undefined}
      >
        <ReportStatus
          label="balance sheet"
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
        >
          {balanceSheet ? (
            <BalanceSheetTable
              report={balanceSheet}
              ledgerQuery={{ via: "balance-sheet", to: balanceSheet.asOf }}
              showBalanceCheck={false}
            />
          ) : null}
        </ReportStatus>
      </ReportPanel>
    </ReportPageLayout>
  );
};

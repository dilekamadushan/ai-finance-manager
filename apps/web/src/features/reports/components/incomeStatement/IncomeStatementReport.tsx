import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS, REPORT_QUESTIONS } from "../../constants.ts";
import { useReportSearch } from "../../hooks/useReportSearch.ts";
import { formatReportPeriod } from "../../utils/formatReportPeriod.ts";
import { AskAboutReport } from "../layout/AskAboutReport.tsx";
import { AsideCard } from "../layout/AsideCard.tsx";
import { IncomeStatementTable } from "./IncomeStatementTable.tsx";
import { QuickRanges } from "../layout/QuickRanges.tsx";
import { PeriodDateInputs } from "../layout/PeriodDateInputs.tsx";
import { ReportPageLayout } from "../layout/ReportPageLayout.tsx";
import { ReportPanel } from "../layout/ReportPanel.tsx";
import { ReportStatus } from "../layout/ReportStatus.tsx";

export const IncomeStatementReport = () => {
  const { search, setSearchValues } = useReportSearch();

  const {
    data: incomeStatement,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery(reportQueries.incomeStatement({ from: search.from, to: search.to }));

  return (
    <ReportPageLayout
      title="Income statement"
      crumbs={[{ label: "Reports", to: REPORT_PATHS.overview }, { label: "Income statement" }]}
      filters={
        <PeriodDateInputs from={search.from} to={search.to} usedPeriod={incomeStatement} onChange={setSearchValues} />
      }
      toolbar={
        <QuickRanges from={search.from} to={search.to} onSelect={({ from, to }) => setSearchValues({ from, to })} />
      }
      aside={
        <>
          {incomeStatement ? (
            <AsideCard title="Net income">
              <span className="text-2xl font-semibold">
                <Money amount={incomeStatement.netIncome} />
              </span>
              <p className="text-text-muted">
                Revenue <Money amount={incomeStatement.revenue.total} /> minus expenses{" "}
                <Money amount={incomeStatement.expenses.total} />
              </p>
            </AsideCard>
          ) : null}
          <AskAboutReport questions={REPORT_QUESTIONS.incomeStatement} />
        </>
      }
    >
      <ReportPanel
        title="Revenue and expenses"
        subtitle={
          incomeStatement ? `${formatReportPeriod(incomeStatement)}, in ${incomeStatement.currency}` : undefined
        }
      >
        <ReportStatus
          label="income statement"
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
        >
          {incomeStatement ? (
            <IncomeStatementTable
              report={incomeStatement}
              ledgerQuery={{ via: "income-statement", from: incomeStatement.from, to: incomeStatement.to }}
            />
          ) : null}
        </ReportStatus>
      </ReportPanel>
    </ReportPageLayout>
  );
};

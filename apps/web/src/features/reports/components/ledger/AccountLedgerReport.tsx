import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { reportQueries } from "@/api/reports/index.ts";
import { ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { Pagination } from "@/components/common/Pagination.tsx";
import { LEDGER_PAGE_SIZE, REPORT_QUESTIONS } from "../../constants.ts";
import { useReportSearch } from "../../hooks/useReportSearch.ts";
import { formatReportPeriod } from "../../utils/formatReportPeriod.ts";
import { buildLedgerCrumbs } from "../../utils/buildLedgerCrumbs.ts";
import { buildLedgerPath } from "../../utils/buildLedgerPath.ts";
import { AccountChooser } from "./AccountChooser.tsx";
import { AccountLedgerTable } from "./AccountLedgerTable.tsx";
import { AskAboutReport } from "../layout/AskAboutReport.tsx";
import { LedgerAccountSelect } from "./LedgerAccountSelect.tsx";
import { LedgerSummaryCards } from "./LedgerSummaryCards.tsx";
import { QuickRanges } from "../layout/QuickRanges.tsx";
import { PeriodDateInputs } from "../layout/PeriodDateInputs.tsx";
import { ReportPageLayout } from "../layout/ReportPageLayout.tsx";
import { ReportPanel } from "../layout/ReportPanel.tsx";
import { ReportStatus } from "../layout/ReportStatus.tsx";

export const AccountLedgerReport = () => {
  const { accountId = "" } = useParams();
  const navigate = useNavigate();
  const { search, setSearchValues } = useReportSearch();

  const {
    data: accountLedger,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    ...reportQueries.accountLedger({
      accountId,
      from: search.from,
      to: search.to,
      page: search.page,
      pageSize: LEDGER_PAGE_SIZE,
    }),
    enabled: accountId !== "",
  });
  const accountLabel = accountLedger ? `${accountLedger.account.code} ${accountLedger.account.name}` : "Account ledger";
  const openAccount = useCallback(
    (nextAccountId: string) =>
      void navigate(buildLedgerPath(nextAccountId, { via: search.via, from: search.from, to: search.to })),
    [navigate, search.via, search.from, search.to]
  );

  return (
    <ReportPageLayout
      title={accountLabel}
      subtitle={accountLedger ? ACCOUNT_TYPE_LABELS[accountLedger.account.type] : undefined}
      crumbs={buildLedgerCrumbs({ search, accountLabel })}
      filters={
        <>
          <LedgerAccountSelect accountId={accountId || undefined} onChange={openAccount} />
          <PeriodDateInputs from={search.from} to={search.to} usedPeriod={accountLedger} onChange={setSearchValues} />
        </>
      }
      toolbar={
        <QuickRanges from={search.from} to={search.to} onSelect={({ from, to }) => setSearchValues({ from, to })} />
      }
      aside={<AskAboutReport questions={REPORT_QUESTIONS.ledger} />}
    >
      {accountId === "" ? (
        <AccountChooser onChoose={openAccount} />
      ) : (
        <ReportStatus
          label="ledger"
          isPending={isPending}
          isError={isError}
          error={error}
          onRetry={() => void refetch()}
        >
          {accountLedger ? (
            <div className="flex flex-col gap-4">
              <LedgerSummaryCards report={accountLedger} />
              <ReportPanel
                title="Lines and running balance"
                subtitle={`${formatReportPeriod(accountLedger)}, posted entries only, in ${accountLedger.currency}`}
              >
                <AccountLedgerTable report={accountLedger} />
                <Pagination
                  page={accountLedger.page}
                  pageSize={accountLedger.pageSize}
                  total={accountLedger.total}
                  itemName="lines"
                  onPageChange={(page) => setSearchValues({ page: String(page) })}
                />
              </ReportPanel>
            </div>
          ) : null}
        </ReportStatus>
      )}
    </ReportPageLayout>
  );
};

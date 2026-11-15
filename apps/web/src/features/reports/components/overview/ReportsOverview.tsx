import { PageHeader } from "@/components/common/PageHeader.tsx";
import { REPORT_QUESTIONS } from "../../constants.ts";
import { AskAboutReport } from "../layout/AskAboutReport.tsx";
import { BalanceSheetTile } from "./BalanceSheetTile.tsx";
import { IncomeStatementTile } from "./IncomeStatementTile.tsx";
import { LedgerTile } from "./LedgerTile.tsx";
import { TrialBalanceTile } from "./TrialBalanceTile.tsx";

/** Every report as a tile with its key figure, from posted entries only; each tile opens its report. */
export const ReportsOverview = () => (
  <>
    <PageHeader title="Reports" description="Figures from posted entries only, in your base currency." />
    <div className="grid gap-4 md:grid-cols-2">
      <IncomeStatementTile />
      <BalanceSheetTile />
      <TrialBalanceTile />
      <LedgerTile />
    </div>
    <div className="mt-4 max-w-xl">
      <AskAboutReport questions={REPORT_QUESTIONS.overview} />
    </div>
  </>
);

import Big from "big.js";
import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS } from "../../constants.ts";
import { ReportTile } from "./ReportTile.tsx";
import { TileFigure } from "./TileFigure.tsx";

export const TrialBalanceTile = () => {
  const { data: trialBalance, isPending, isError } = useQuery(reportQueries.trialBalance());

  return (
    <ReportTile
      title="Trial balance"
      to={REPORT_PATHS.trialBalance}
      caption="Debits and credits of every account today"
    >
      <TileFigure label="trial balance" isPending={isPending} isError={isError}>
        {trialBalance ? (
          <>
            <span className="text-2xl font-semibold">
              {Big(trialBalance.difference).eq(0) ? "Balanced" : "Out of balance"}
            </span>
            <span className="text-sm text-text-muted">
              Debits = credits <Money amount={trialBalance.totalDebits} /> · {trialBalance.rows.length} accounts
            </span>
          </>
        ) : null}
      </TileFigure>
    </ReportTile>
  );
};

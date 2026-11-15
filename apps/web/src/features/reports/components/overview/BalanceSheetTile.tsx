import Big from "big.js";
import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS } from "../../constants.ts";
import { ReportTile } from "./ReportTile.tsx";
import { TileFigure } from "./TileFigure.tsx";

export const BalanceSheetTile = () => {
  const { data: balanceSheet, isPending, isError } = useQuery(reportQueries.balanceSheet());

  return (
    <ReportTile title="Balance sheet" to={REPORT_PATHS.balanceSheet} caption="Total assets today">
      <TileFigure label="balance sheet" isPending={isPending} isError={isError}>
        {balanceSheet ? (
          <>
            <span className="text-2xl font-semibold">
              <Money amount={balanceSheet.assets.total} />
            </span>
            <span className="text-sm text-text-muted">
              {Big(balanceSheet.difference).eq(0) ? "✓ Assets = liabilities + equity" : "Out of balance"}
            </span>
          </>
        ) : null}
      </TileFigure>
    </ReportTile>
  );
};

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS, TILE_LEDGER_PAGE_SIZE } from "../../constants.ts";
import { buildLedgerPath } from "../../utils/buildLedgerPath.ts";
import { LedgerAccountSelect } from "../ledger/LedgerAccountSelect.tsx";
import { ReportTile } from "./ReportTile.tsx";
import { TileFigure } from "./TileFigure.tsx";

/** One account's balance today; it starts on the first asset account (usually the bank). */
export const LedgerTile = () => {
  const { data: accounts } = useQuery(accountQueries.list());

  const [chosenAccountId, setChosenAccountId] = useState<string | null>(null);
  const accountId =
    chosenAccountId ?? accounts?.find((account) => account.type === "asset" && !account.archived)?.id ?? "";
  const {
    data: accountLedger,
    isPending,
    isError,
  } = useQuery({
    ...reportQueries.accountLedger({ accountId, page: 1, pageSize: TILE_LEDGER_PAGE_SIZE }),
    enabled: accountId !== "",
  });

  return (
    <ReportTile
      title="Account ledger"
      to={accountId ? buildLedgerPath(accountId) : REPORT_PATHS.ledger}
      caption="One account's balance and history"
    >
      <div className="relative z-10">
        <LedgerAccountSelect accountId={accountId || undefined} onChange={setChosenAccountId} />
      </div>
      <TileFigure label="ledger" isPending={isPending} isError={isError}>
        {accountLedger ? (
          <span className="text-sm text-text-muted">
            Balance today <Money amount={accountLedger.closingBalance} /> · {accountLedger.total} lines this month
          </span>
        ) : null}
      </TileFigure>
    </ReportTile>
  );
};

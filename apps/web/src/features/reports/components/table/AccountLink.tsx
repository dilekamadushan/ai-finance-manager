import { Link } from "react-router";
import type { AccountLinkProps } from "../../types.ts";
import { buildLedgerPath } from "../../utils/buildLedgerPath.ts";

/** An account in a report opens its ledger, keeping the report in the breadcrumb. */
export const AccountLink = ({ account, ledgerQuery }: AccountLinkProps) => (
  <Link to={buildLedgerPath(account.accountId, ledgerQuery)} className="hover:underline hover:underline-offset-2">
    <span className="text-text-muted tabular-nums">{account.code}</span> {account.name}
  </Link>
);

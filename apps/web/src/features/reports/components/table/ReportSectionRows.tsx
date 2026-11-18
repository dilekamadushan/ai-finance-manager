import type { ReportSectionRowsProps } from "../../types.ts";
import { AccountLink } from "./AccountLink.tsx";
import { ReportAmount } from "./ReportAmount.tsx";
import { TotalRow } from "./TotalRow.tsx";

/** A section of the income statement or balance sheet: a heading, one row per account, and its total. */
export const ReportSectionRows = ({ title, section, ledgerQuery }: ReportSectionRowsProps) => (
  <>
    <tr>
      <th colSpan={2} scope="colgroup" className="pt-4 pb-1 text-left text-xs tracking-wide text-text-muted uppercase">
        {title}
      </th>
    </tr>
    {section.lines.map((line) => (
      <tr key={line.accountId}>
        <td className="py-1.5 pr-4">
          <AccountLink account={line} ledgerQuery={ledgerQuery} />
        </td>
        <td className="py-1.5 text-right">
          <ReportAmount amount={line.amount} ownAmount={line.ownBalance} currency={line.currency} />
        </td>
      </tr>
    ))}
    <TotalRow label={`Total ${title.toLowerCase()}`} amount={section.total} />
  </>
);

import type { AccountsTableProps } from "../../types.ts";
import { AccountRow } from "./AccountRow.tsx";

/** The chart of accounts, one section per type; a type with no accounts (or no matches) is left out. */
export const AccountsTable = ({ sections, openId, onOpen }: AccountsTableProps) => (
  <table className="w-full text-sm">
    <thead>
      <tr className="text-left text-xs font-medium tracking-wide text-text-muted uppercase">
        <th className="px-4 py-3">Account</th>
        <th className="w-28 px-4 py-3">Currency</th>
      </tr>
    </thead>
    {sections
      .filter((section) => section.rows.length > 0)
      .map((section) => (
        <tbody key={section.type} aria-label={section.label}>
          <tr>
            <th
              colSpan={2}
              scope="colgroup"
              className="bg-surface-muted px-4 py-2 text-left text-xs font-semibold tracking-wide text-text-muted uppercase"
            >
              {section.label}
            </th>
          </tr>
          {section.rows.map((row) => (
            <AccountRow key={row.account.id} row={row} isOpen={row.account.id === openId} onOpen={onOpen} />
          ))}
        </tbody>
      ))}
  </table>
);

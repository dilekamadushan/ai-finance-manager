import { CornerDownRight } from "lucide-react";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { INDENT_REM_PER_LEVEL, ROW_PADDING_REM } from "../../constants.ts";
import type { AccountRowProps } from "../../types.ts";

/** One account; a sub-account sits indented under its parent with ↳, a parent says how many it has. */
export const AccountRow = ({ row: { account, depth, childCount }, isOpen, onOpen }: AccountRowProps) => (
  <tr className={mergeClassNames("border-t border-border", isOpen && "bg-surface-muted")}>
    <td className="py-1">
      <button
        type="button"
        aria-current={isOpen ? "true" : undefined}
        onClick={() => onOpen(account.id)}
        className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left hover:bg-surface-muted"
        style={{ paddingLeft: `${ROW_PADDING_REM + depth * INDENT_REM_PER_LEVEL}rem` }}
      >
        {depth > 0 ? (
          <CornerDownRight aria-label="Sub-account of the account above" className="size-4 text-text-muted" />
        ) : null}
        <span className="tabular-nums text-text-muted">{account.code}</span>
        <span className={mergeClassNames("truncate", account.archived && "text-text-muted line-through")}>
          {account.name}
        </span>
        {childCount > 0 ? (
          <span className="text-xs text-text-muted">
            · {childCount} sub-account{childCount === 1 ? "" : "s"}
          </span>
        ) : null}
        {account.archived ? (
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-text-muted">Archived</span>
        ) : null}
      </button>
    </td>
    <td className="px-4 text-sm text-text-muted">{account.currency}</td>
  </tr>
);

import { ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AccountNameProps } from "./types.ts";

/** "5010 · Office rent" with its type underneath, wherever one account is shown on its own. */
export const AccountName = ({ code, name, type, className }: AccountNameProps) => (
  <span className={mergeClassNames("flex min-w-0 flex-col", className)}>
    <span className="truncate">
      {code} · {name}
    </span>
    <span className="text-xs text-text-muted">{ACCOUNT_TYPE_LABELS[type]}</span>
  </span>
);

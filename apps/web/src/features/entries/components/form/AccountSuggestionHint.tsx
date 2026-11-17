import { AccountName } from "@/components/common/AccountName.tsx";
import { AiIcon } from "@/components/common/AiIcon.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { ENTRY_SIDE_SHORT_LABELS } from "@/lib/accounts/constants.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AccountSuggestionHintProps } from "../../types.ts";

const HINT_BOX_CLASS_NAME = "rounded-lg bg-accent-soft px-4 py-3 text-sm";

/** The AI's suggested accounts under the description; Apply puts them on the lines, nothing changes before that. */
export const AccountSuggestionHint = ({ suggestedLines, accounts, isFinding, onApply }: AccountSuggestionHintProps) => {
  if (isFinding) {
    return (
      <p
        role="status"
        className={mergeClassNames(HINT_BOX_CLASS_NAME, "flex items-center gap-2 font-semibold text-accent-text")}
      >
        <AiIcon isWorking />
        Finding your usual accounts…
      </p>
    );
  }

  if (suggestedLines.length === 0) return null;

  const accountsById = new Map(accounts.map((account) => [account.id, account]));

  return (
    <section
      aria-label="Suggested accounts"
      className={mergeClassNames(HINT_BOX_CLASS_NAME, "flex flex-wrap items-start justify-between gap-3")}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <span className="flex items-center gap-2 font-semibold text-accent-text">
          <AiIcon />
          Suggested accounts
        </span>
        <ul className="flex flex-col gap-2">
          {suggestedLines.map((line) => {
            const account = accountsById.get(line.accountId);

            return (
              <li key={`${line.side}-${line.accountId}`} className="flex items-start gap-2">
                <span className="w-6 font-semibold">{ENTRY_SIDE_SHORT_LABELS[line.side]}</span>
                {account ? <AccountName code={account.code} name={account.name} type={account.type} /> : null}
                <span className="text-text-muted">· {line.reason}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <Button type="button" variant="secondary" size="sm" onClick={onApply}>
        Apply
      </Button>
    </section>
  );
};

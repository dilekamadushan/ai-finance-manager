import type { AccountChooserProps } from "../../types.ts";
import { LedgerAccountSelect } from "./LedgerAccountSelect.tsx";

export const AccountChooser = ({ onChoose }: AccountChooserProps) => (
  <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 text-sm">
    <p className="text-text-muted">Choose an account to see its lines and running balance.</p>
    <div className="max-w-sm">
      <LedgerAccountSelect accountId={undefined} onChange={onChoose} />
    </div>
  </div>
);

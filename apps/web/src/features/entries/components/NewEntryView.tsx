import { useSearchParams } from "react-router";
import type { Account } from "@spiich/shared";
import { useAccounts } from "@/api/accounts/useAccounts.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { Skeleton } from "@/components/ui/Skeleton.tsx";
import { emptyEntryValues } from "../emptyEntryValues.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { EntryMode } from "../types.ts";
import { AiEntryPanel } from "./AiEntryPanel.tsx";
import { EntryForm } from "./EntryForm.tsx";
import { EntryModeSwitch } from "./EntryModeSwitch.tsx";

const EMPTY_ACCOUNTS: Account[] = [];

export const NewEntryView = () => {
  const [searchParams] = useSearchParams();
  const mode: EntryMode = searchParams.get("mode") === "manual" ? "manual" : "ai";
  const accounts = useAccounts();
  const draft = useEntryDraftStore((state) => state.draft);
  const reasoning = useEntryDraftStore((state) => state.reasoning);
  const version = useEntryDraftStore((state) => state.version);

  return (
    <>
      <PageHeader
        title="New entry"
        description="Describe it in words, or fill in the form yourself. Nothing posts until you confirm."
        actions={<EntryModeSwitch mode={mode} />}
      />
      <div className="flex flex-wrap items-start gap-6">
        {mode === "ai" ? (
          <div className="min-w-0 flex-[1_1_340px]">
            <AiEntryPanel />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-4">
          {reasoning && draft ? (
            <p className="rounded-lg border border-dashed border-border-strong p-4 text-sm">
              <span className="block text-xs font-semibold tracking-wide text-text-muted uppercase">
                Why these accounts
              </span>
              {reasoning}
            </p>
          ) : null}
          {accounts.isPending ? <Skeleton className="h-96 rounded-2xl" /> : null}
          {accounts.isError ? (
            <ErrorState
              title="Couldn't load accounts"
              description="The form needs your chart of accounts."
              onRetry={() => void accounts.refetch()}
            />
          ) : null}
          {accounts.data ? (
            <EntryForm
              key={version}
              initialValues={draft ?? emptyEntryValues()}
              accounts={accounts.data ?? EMPTY_ACCOUNTS}
              suggestedByAi={draft !== null}
            />
          ) : null}
        </div>
      </div>
    </>
  );
};

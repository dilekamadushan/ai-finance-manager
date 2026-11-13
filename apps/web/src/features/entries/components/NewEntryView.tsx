import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { FORM_SKELETON_ROWS } from "../constants.ts";
import { createEmptyEntryValues } from "../createEmptyEntryValues.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { EntryMode } from "../types.ts";
import { AiEntryPanel } from "./AiEntryPanel.tsx";
import { EntryForm } from "./EntryForm.tsx";
import { EntryModeSwitch } from "./EntryModeSwitch.tsx";

export const NewEntryView = () => {
  const [searchParams] = useSearchParams();
  const mode: EntryMode = searchParams.get("mode") === "manual" ? "manual" : "ai";

  const { data: accounts, isPending, isError, error, refetch } = useQuery(accountQueries.list());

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
          {isPending ? (
            <DelayedContent>
              <SkeletonLayout
                label="Loading the entry form"
                rows={FORM_SKELETON_ROWS}
                className="rounded-2xl border border-border bg-surface p-6"
              />
            </DelayedContent>
          ) : null}
          {isError ? (
            <ErrorState
              title="Couldn't load accounts"
              description={`The form needs your chart of accounts. ${getErrorMessage(error)}`}
              onRetry={() => void refetch()}
            />
          ) : null}
          {accounts ? (
            <EntryForm
              key={version}
              initialValues={draft ?? createEmptyEntryValues()}
              accounts={accounts}
              suggestedByAi={draft !== null}
            />
          ) : null}
        </div>
      </div>
    </>
  );
};

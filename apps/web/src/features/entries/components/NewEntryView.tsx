import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { FORM_SKELETON_ROWS } from "../constants.ts";
import { createEmptyEntryValues } from "../utils/createEmptyEntryValues.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import type { EntryMode } from "../types.ts";
import { AiEntryPanel } from "./ai/AiEntryPanel.tsx";
import { EntryForm } from "./form/EntryForm.tsx";
import { EntryModeSwitch } from "./EntryModeSwitch.tsx";

export const NewEntryView = () => {
  const [searchParams] = useSearchParams();

  const mode: EntryMode = searchParams.get("mode") === "manual" ? "manual" : "ai";

  const { data: accounts, isPending, isError, error, refetch } = useQuery(accountQueries.list());

  const draftFormValues = useEntryDraftStore((state) => state.draftFormValues);
  const formResetKey = useEntryDraftStore((state) => state.formResetKey);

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
              key={formResetKey}
              initialValues={draftFormValues ?? createEmptyEntryValues()}
              accounts={accounts}
              suggestedByAi={draftFormValues !== null}
              suggestsAccounts={mode === "manual"}
            />
          ) : null}
        </div>
      </div>
    </>
  );
};

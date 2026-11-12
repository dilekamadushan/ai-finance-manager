import type { EntryDraft } from "@/api/agent/types.ts";
import { emptyEntryValues } from "./emptyEntryValues.ts";
import type { EntryFormValues } from "./types.ts";

export const draftToFormValues = (draft: EntryDraft): EntryFormValues => ({
  ...emptyEntryValues(),
  date: draft.date,
  description: draft.description,
  lines: draft.lines.map((line) => ({
    accountId: line.accountId,
    debit: line.debit ?? "",
    credit: line.credit ?? "",
    memo: line.memo ?? "",
  })),
});

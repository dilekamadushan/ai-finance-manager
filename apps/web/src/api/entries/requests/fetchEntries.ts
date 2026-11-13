import type { JournalEntryPage } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ENTRIES_PATH } from "../constants.ts";
import type { EntryListParams } from "../types.ts";

export const fetchEntries = (params: EntryListParams) => {
  const query = new URLSearchParams({
    search: params.search,
    status: params.status,
    page: String(params.page),
    pageSize: String(params.pageSize),
  });

  return requestJson<JournalEntryPage>(`${ENTRIES_PATH}?${query.toString()}`);
};

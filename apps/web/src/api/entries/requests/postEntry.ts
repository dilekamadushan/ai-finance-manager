import type { JournalEntry } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { ENTRIES_PATH } from "../constants.ts";
import type { EntryActionOptions } from "../types.ts";

export const postEntry = ({ entryId, idempotencyKey }: EntryActionOptions) =>
  requestJson<JournalEntry>(`${ENTRIES_PATH}/${entryId}/post`, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
  });

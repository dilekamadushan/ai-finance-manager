import type { JournalEntry } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { ENTRIES_PATH } from "../constants.ts";
import type { UpdateDraftOptions } from "../types.ts";

export const updateDraftEntry = ({ entryId, request, idempotencyKey }: UpdateDraftOptions) =>
  requestJson<JournalEntry>(`${ENTRIES_PATH}/${entryId}`, {
    method: "PUT",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });

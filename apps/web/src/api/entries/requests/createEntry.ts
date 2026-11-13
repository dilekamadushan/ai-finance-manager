import type { JournalEntry } from "@spiich/shared";
import { IDEMPOTENCY_KEY_HEADER } from "../../http/constants.ts";
import { requestJson } from "../../http/requestJson.ts";
import { DRAFT_ENTRIES_PATH, ENTRIES_PATH } from "../constants.ts";
import type { SaveEntryOptions } from "../types.ts";

export const createEntry = ({ request, post, idempotencyKey }: SaveEntryOptions) =>
  requestJson<JournalEntry>(post ? ENTRIES_PATH : DRAFT_ENTRIES_PATH, {
    method: "POST",
    headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    body: JSON.stringify(request),
  });

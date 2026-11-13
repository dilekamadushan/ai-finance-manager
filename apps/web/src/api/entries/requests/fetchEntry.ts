import type { JournalEntry } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ENTRIES_PATH } from "../constants.ts";

export const fetchEntry = (entryId: string) => requestJson<JournalEntry>(`${ENTRIES_PATH}/${entryId}`);

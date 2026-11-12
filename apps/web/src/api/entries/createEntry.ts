import type { JournalEntry } from "@spiich/shared";
import { requestJson } from "../http/requestJson.ts";
import type { NewEntryRequest } from "./types.ts";

export const createEntry = (request: NewEntryRequest) =>
  requestJson<JournalEntry>("/api/entries", { method: "POST", body: JSON.stringify(request) });

import type { JournalEntry } from "@spiich/shared";

/** create_draft_entry returns the saved entry as structured content; anything else isn't a draft. */
export const readDraftEntry = (result: unknown): JournalEntry | null => {
  const entry = (result as { structuredContent?: unknown } | null)?.structuredContent ?? result;
  const candidate = entry as Partial<JournalEntry> | null;

  return candidate && typeof candidate.id === "string" && typeof candidate.number === "string"
    ? (candidate as JournalEntry)
    : null;
};

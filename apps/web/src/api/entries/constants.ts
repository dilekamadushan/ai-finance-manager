export const ENTRIES_PATH = "/api/entries";

export const DRAFT_ENTRIES_PATH = "/api/entries/drafts";

/** Demo only: slows the transactions list so the skeleton shows. 1000 when run locally, 0 in tests and CI. */
export const DEMO_LIST_DELAY_MS = Number(import.meta.env.VITE_DEMO_LIST_DELAY_MS ?? 0);

import { seedEntries } from "./seedEntries.ts";

/** In-memory data for the mock API; resets on page reload. */
export const db = { entries: seedEntries(), nextNumber: 1050 };

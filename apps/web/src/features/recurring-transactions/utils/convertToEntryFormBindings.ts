import type { EntryFormBindings } from "@/features/entries/index.ts";
import type { RecurringFormBindings } from "../types.ts";

/** The entry form's pieces fit this wider form, but react-hook-form's types can't tell, so it's cast once. */
export const convertToEntryFormBindings = (form: RecurringFormBindings) => form as unknown as EntryFormBindings;

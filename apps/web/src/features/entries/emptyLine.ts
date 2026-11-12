import type { EntryLineValues } from "./types.ts";

export const emptyLine = (): EntryLineValues => ({ accountId: "", debit: "", credit: "", memo: "" });

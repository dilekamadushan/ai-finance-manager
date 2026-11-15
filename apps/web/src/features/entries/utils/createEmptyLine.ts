import type { EntryLineValues } from "../types.ts";

export const createEmptyLine = (): EntryLineValues => ({ accountId: "", debit: "", credit: "", memo: "" });

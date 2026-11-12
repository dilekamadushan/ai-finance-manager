import { ledgerSchema } from "./ledgerSchema.ts";

export const entryStatus = ledgerSchema.enum("entry_status", ["draft", "posted"]);

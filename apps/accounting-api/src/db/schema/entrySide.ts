import { ledgerSchema } from "./ledgerSchema.ts";

export const entrySide = ledgerSchema.enum("entry_side", ["debit", "credit"]);

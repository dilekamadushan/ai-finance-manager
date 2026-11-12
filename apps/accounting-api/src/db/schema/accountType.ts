import { ledgerSchema } from "./ledgerSchema.ts";

export const accountType = ledgerSchema.enum("account_type", ["asset", "liability", "equity", "revenue", "expense"]);

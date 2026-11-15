import { registerSearchTransactionsTool } from "./registerSearchTransactionsTool.ts";
import { registerGetTransactionTool } from "./registerGetTransactionTool.ts";
import { registerCreateDraftEntryTool } from "./registerCreateDraftEntryTool.ts";

/** Journal entries: find and read them, and save drafts (never post). */
export const TRANSACTION_TOOLS = [
  registerSearchTransactionsTool,
  registerGetTransactionTool,
  registerCreateDraftEntryTool,
];

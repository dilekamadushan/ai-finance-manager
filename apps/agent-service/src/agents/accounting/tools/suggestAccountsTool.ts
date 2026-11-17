import { createTool } from "@mastra/core/tools";
import { ENTRY_SIDES } from "@spiich/shared";
import { z } from "zod";
import { MIN_SUGGESTED_LINES, SUGGEST_ACCOUNTS_TOOL } from "./constants.ts";

/** Hands the user the accounts the agent suggests and ends the turn; the reply streams them as a suggestion event. */
export const suggestAccountsTool = createTool({
  id: SUGGEST_ACCOUNTS_TOOL,
  description:
    "Give the user the accounts you suggest for their transaction: one line per account with its side and a " +
    "short reason (e.g. 'same as JE-1004', 'you corrected Nordlys AB to this'). Use only account ids that " +
    "list_accounts or search_transactions returned. After calling this tool, stop.",
  inputSchema: z.object({
    lines: z
      .array(
        z.object({
          accountId: z.string().min(1).describe("The account's id from list_accounts or search_transactions"),
          side: z.enum(ENTRY_SIDES).describe("'debit' or 'credit'"),
          reason: z.string().min(1).describe("Why this account, in a few words"),
        })
      )
      .min(MIN_SUGGESTED_LINES),
  }),
  execute: async ({ lines }) => ({ lines }),
});

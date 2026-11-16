import { z } from "zod";

const NO_RECORDS_DATA = "Never amounts, dates, entry numbers or statuses: those come from the tools.";

/**
 * The profile the agent keeps per user across conversations: only how they talk and record things. Mastra validates
 * every update against it, so there is nowhere to put figures or a list of entries.
 */
export const workingMemorySchema = z
  .object({
    accountNicknames: z
      .array(z.object({ nickname: z.string(), account: z.string() }).strict())
      .describe(`Names the user uses for accounts, e.g. "the card" → "2890 Company card". ${NO_RECORDS_DATA}`),
    counterpartyAccounts: z
      .array(z.object({ counterparty: z.string(), usualAccounts: z.string() }).strict())
      .describe(
        `Where a counterparty is usually recorded, e.g. "Nordlys AB" → "1510 Accounts receivable / 3041 Consulting services". ${NO_RECORDS_DATA}`
      ),
    preferences: z
      .array(z.string())
      .describe(`How the user wants answers, e.g. "short", "in Swedish". ${NO_RECORDS_DATA}`),
  })
  .partial()
  .strict();

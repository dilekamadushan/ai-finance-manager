import { randomUUID } from "node:crypto";
import { createEntryRequestSchema } from "@spiich/shared";
import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

export const registerCreateDraftEntryTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.createDraftEntry,
    {
      title: "Create draft entry",
      description:
        "Saves a journal entry as a DRAFT; it does not post it. The user reviews and posts it in Tally. " +
        "date is YYYY-MM-DD; lines need at least two, each with an accountId from list_accounts, side 'debit' or " +
        "'credit' and a positive amount like '2400.00'. Total debits must equal total credits for it to be postable. " +
        "currency defaults to the user's base currency (SEK). For another currency, Tally applies its stored rate " +
        "on the entry's date; there is no rate to send.",
      inputSchema: createEntryRequestSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    (request) =>
      runTool({ toolName: TOOL_NAMES.createDraftEntry, logger }, async () => {
        const draft = await apiClient.createDraftEntry(request, randomUUID());

        logger.info({ entryId: draft.id, number: draft.number }, "draft entry created by tool");

        return buildToolResult(
          `Saved draft ${draft.number} (${draft.total} ${draft.currency}). It is NOT posted: the user posts it in Tally.`,
          draft
        );
      })
  );
};

import { createTool } from "@mastra/core/tools";
import { ANOMALY_STATUS_FILTERS } from "@spiich/shared";
import { z } from "zod";
import { listAnomalies } from "../../../services/anomaliesService.ts";
import type { DbClient } from "../../../db/types.ts";
import { REQUEST_CONTEXT_KEYS } from "../../shared/tools/constants.ts";
import { LIST_ANOMALIES_TOOL } from "./constants.ts";

/** The caller's alerts, read straight from agent-service's own database (the conversation knows whose they are). */
export const createListAnomaliesTool = (dbClient: DbClient) =>
  createTool({
    id: LIST_ANOMALIES_TOOL,
    description:
      "Alerts about unusual transactions (possible duplicates, unusual amounts, unusual patterns): the entry, why it " +
      "was flagged, its severity and status, and when the records were last checked. Use it to answer whether " +
      "anything looks unusual or why an entry was flagged.",
    inputSchema: z.object({
      status: z.enum(ANOMALY_STATUS_FILTERS).default("open").describe("'open' (default), 'dismissed' or 'all'"),
    }),
    execute: async ({ status }, { requestContext }) => {
      const userId = String(requestContext?.get(REQUEST_CONTEXT_KEYS.userId) ?? "");

      return listAnomalies({ dbClient, userId, statusFilter: status });
    },
  });

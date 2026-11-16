import { createEntryRequestSchema, listEntriesQuerySchema, reverseEntryRequestSchema } from "@spiich/shared";
import { Router } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { parseRequest, requireIdempotencyKey } from "@spiich/middleware";
import { createDraftEntry, postEntry, updateDraftEntry } from "../services/draftsService.ts";
import { createPostedEntry, getEntry, listEntries } from "../services/entriesService.ts";
import { reverseEntry } from "../services/reversalsService.ts";
import { entryParamsSchema } from "./entryParamsSchema.ts";
import type { EntriesDependencies } from "./types.ts";

export const createEntriesRouter = ({ dbClient, logger }: EntriesDependencies) => {
  const router = Router();
  const entriesLogger = logger.child({ feature: "entries" });

  router.get("/", async (request, response) => {
    const parsedEntriesQuery = parseRequest(listEntriesQuerySchema, request.query);
    const userId = request.userId;
    const entries = await listEntries({ dbClient, logger: entriesLogger, userId, query: parsedEntriesQuery });

    response.json(entries);
  });

  router.get("/:entryId", async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);
    const userId = request.userId;
    const entry = await getEntry({ dbClient, logger: entriesLogger, userId, entryId });

    response.json(entry);
  });

  router.post("/", requireIdempotencyKey, async (request, response) => {
    const parsedEntryBody = parseRequest(createEntryRequestSchema, request.body);
    const userId = request.userId;
    const postedEntry = await createPostedEntry({ dbClient, logger: entriesLogger, userId, request: parsedEntryBody });

    response.status(HTTP_STATUS.created).json(postedEntry);
  });

  router.post("/drafts", requireIdempotencyKey, async (request, response) => {
    const parsedDraftBody = parseRequest(createEntryRequestSchema, request.body);
    const userId = request.userId;
    const draft = await createDraftEntry({ dbClient, logger: entriesLogger, userId, request: parsedDraftBody });

    response.status(HTTP_STATUS.created).json(draft);
  });

  router.put("/:entryId", requireIdempotencyKey, async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);
    const parsedDraftBody = parseRequest(createEntryRequestSchema, request.body);
    const userId = request.userId;
    const updatedDraft = await updateDraftEntry({
      dbClient,
      logger: entriesLogger,
      userId,
      entryId,
      request: parsedDraftBody,
    });

    response.json(updatedDraft);
  });

  router.post("/:entryId/post", requireIdempotencyKey, async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);
    const userId = request.userId;
    const postedEntry = await postEntry({ dbClient, logger: entriesLogger, userId, entryId });

    response.json(postedEntry);
  });

  router.post("/:entryId/reverse", requireIdempotencyKey, async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);
    const { date } = parseRequest(reverseEntryRequestSchema, request.body ?? {});
    const userId = request.userId;
    const reversal = await reverseEntry({ dbClient, logger: entriesLogger, userId, entryId, date });

    response.status(HTTP_STATUS.created).json(reversal);
  });

  return router;
};

import { createEntryRequestSchema, listEntriesQuerySchema, reverseEntryRequestSchema } from "@spiich/shared";
import { Router } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { getCurrentUserId, requireIdempotencyKey } from "@spiich/middleware";
import { parseRequest } from "@spiich/errors";
import { createDraftEntry, postEntry } from "../services/draftsService.ts";
import { createPostedEntry, getEntry, listEntries } from "../services/entriesService.ts";
import { reverseEntry } from "../services/reversalsService.ts";
import { entryParamsSchema } from "./entryParamsSchema.ts";
import type { EntriesDependencies } from "./types.ts";

export const createEntriesRouter = ({ database, logger }: EntriesDependencies) => {
  const router = Router();
  const entriesLogger = logger.child({ feature: "entries" });

  router.get("/", async (request, response) => {
    const query = parseRequest(listEntriesQuerySchema, request.query);

    response.json(await listEntries({ database, logger: entriesLogger, userId: getCurrentUserId(request), query }));
  });

  router.get("/:entryId", async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);

    response.json(await getEntry({ database, logger: entriesLogger, userId: getCurrentUserId(request), entryId }));
  });

  router.post("/", requireIdempotencyKey, async (request, response) => {
    const body = parseRequest(createEntryRequestSchema, request.body);
    const entry = await createPostedEntry({
      database,
      logger: entriesLogger,
      userId: getCurrentUserId(request),
      request: body,
    });

    response.status(HTTP_STATUS.created).json(entry);
  });

  router.post("/drafts", requireIdempotencyKey, async (request, response) => {
    const body = parseRequest(createEntryRequestSchema, request.body);
    const draft = await createDraftEntry({
      database,
      logger: entriesLogger,
      userId: getCurrentUserId(request),
      request: body,
    });

    response.status(HTTP_STATUS.created).json(draft);
  });

  router.post("/:entryId/post", requireIdempotencyKey, async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);

    response.json(await postEntry({ database, logger: entriesLogger, userId: getCurrentUserId(request), entryId }));
  });

  router.post("/:entryId/reverse", requireIdempotencyKey, async (request, response) => {
    const { entryId } = parseRequest(entryParamsSchema, request.params);
    const { date } = parseRequest(reverseEntryRequestSchema, request.body ?? {});
    const reversal = await reverseEntry({
      database,
      logger: entriesLogger,
      userId: getCurrentUserId(request),
      entryId,
      date,
    });

    response.status(HTTP_STATUS.created).json(reversal);
  });

  return router;
};

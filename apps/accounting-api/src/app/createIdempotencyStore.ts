import type { IdempotencyStore } from "@spiich/middleware";
import type { DbClient } from "../db/types.ts";
import {
  claimIdempotencyKey,
  findIdempotencyRecord,
  releaseIdempotencyKey,
  saveIdempotentResponse,
} from "../repositories/idempotencyRepository.ts";

export const createIdempotencyStore = (dbClient: DbClient): IdempotencyStore => ({
  claim: (claim) => claimIdempotencyKey(dbClient, claim),
  find: (ref) => findIdempotencyRecord(dbClient, ref),
  save: (response) => saveIdempotentResponse(dbClient, response),
  release: (ref) => releaseIdempotencyKey(dbClient, ref),
});

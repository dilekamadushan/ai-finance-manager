import type { IdempotencyStore } from "@spiich/middleware";
import type { Database } from "../db/types.ts";
import {
  claimIdempotencyKey,
  findIdempotencyRecord,
  releaseIdempotencyKey,
  saveIdempotentResponse,
} from "../repositories/idempotencyRepository.ts";

export const createIdempotencyStore = (database: Database): IdempotencyStore => ({
  claim: (claim) => claimIdempotencyKey(database, claim),
  find: (ref) => findIdempotencyRecord(database, ref),
  save: (response) => saveIdempotentResponse(database, response),
  release: (ref) => releaseIdempotencyKey(database, ref),
});

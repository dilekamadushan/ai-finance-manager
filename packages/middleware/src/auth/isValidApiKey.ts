import { timingSafeEqual } from "node:crypto";

/** Compared in constant time, so the response time doesn't reveal how much of a guess was right. */
export const isValidApiKey = (providedKey: string | undefined, apiKey: string | undefined) => {
  if (!providedKey || !apiKey) return false;

  const provided = Buffer.from(providedKey);
  const expected = Buffer.from(apiKey);

  return provided.length === expected.length && timingSafeEqual(provided, expected);
};

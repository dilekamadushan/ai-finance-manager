import { timingSafeEqual } from "node:crypto";

/** Compared in constant time, so the response time doesn't reveal how much of a guess was right. */
export const isValidServiceApiKey = (providedKey: string | undefined, serviceApiKey: string) => {
  if (!providedKey) return false;

  const provided = Buffer.from(providedKey);
  const expected = Buffer.from(serviceApiKey);

  return provided.length === expected.length && timingSafeEqual(provided, expected);
};

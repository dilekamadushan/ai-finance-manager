import { z } from "zod";
import { ACCOUNT_CODE_PATTERN, ACCOUNT_NAME_MAX_LENGTH, ACCOUNT_TYPES, CURRENCY_CODE_PATTERN } from "../constants.ts";

export const createAccountRequestSchema = z.object({
  code: z.string().regex(ACCOUNT_CODE_PATTERN, { error: "Use 3 to 10 digits, e.g. 1930" }),
  name: z.string().trim().min(1, { error: "Add a name" }).max(ACCOUNT_NAME_MAX_LENGTH),
  type: z.enum(ACCOUNT_TYPES),
  parentId: z.uuid().nullable().optional(),
  currency: z.string().regex(CURRENCY_CODE_PATTERN, { error: "Use a 3-letter currency code, e.g. SEK" }).optional(),
});

import { ACCOUNT_CODE_PATTERN, ACCOUNT_NAME_MAX_LENGTH, ACCOUNT_TYPES, CURRENCIES } from "@spiich/shared";
import { z } from "zod";

/** The form's fields; an empty parent means a top-level account. */
export const accountFormSchema = z.object({
  code: z.string().regex(ACCOUNT_CODE_PATTERN, { error: "Use 3 to 10 digits, e.g. 1930" }),
  name: z.string().trim().min(1, { error: "Add a name" }).max(ACCOUNT_NAME_MAX_LENGTH),
  type: z.enum(ACCOUNT_TYPES),
  parentId: z.string(),
  currency: z.enum(CURRENCIES),
});

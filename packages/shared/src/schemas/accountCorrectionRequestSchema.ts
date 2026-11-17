import { z } from "zod";
import {
  ACCOUNT_CORRECTION_MAX_ACCOUNTS,
  ACCOUNT_LABEL_MAX_LENGTH,
  ENTRY_DESCRIPTION_MAX_LENGTH,
  ENTRY_SIDES,
} from "../constants.ts";

/** The accounts the user posted an AI draft with, after changing the ones the AI chose. */
export const accountCorrectionRequestSchema = z.object({
  description: z.string().trim().min(1).max(ENTRY_DESCRIPTION_MAX_LENGTH),
  accounts: z
    .array(
      z.object({
        side: z.enum(ENTRY_SIDES),
        account: z.string().trim().min(1).max(ACCOUNT_LABEL_MAX_LENGTH),
      })
    )
    .min(2)
    .max(ACCOUNT_CORRECTION_MAX_ACCOUNTS),
});

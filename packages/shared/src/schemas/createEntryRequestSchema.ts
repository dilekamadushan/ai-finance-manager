import { z } from "zod";
import {
  AMOUNT_PATTERN,
  CURRENCY_CODE_PATTERN,
  ENTRY_DESCRIPTION_MAX_LENGTH,
  ENTRY_SIDES,
  EXCHANGE_RATE_PATTERN,
  ISO_DATE_PATTERN,
  MIN_ENTRY_LINES,
} from "../constants.ts";

const lineSchema = z.object({
  accountId: z.uuid({ error: "Choose an account" }),
  side: z.enum(ENTRY_SIDES),
  amount: z
    .string()
    .regex(AMOUNT_PATTERN, { error: "Enter an amount like 2400.00" })
    .refine((amount) => !/^0+(\.0+)?$/.test(amount), { error: "Amount must be more than zero" }),
  memo: z.string().trim().max(ENTRY_DESCRIPTION_MAX_LENGTH).nullable().optional(),
});

export const createEntryRequestSchema = z.object({
  date: z.string().regex(ISO_DATE_PATTERN, { error: "Use a date like 2026-11-12" }),
  description: z.string().trim().min(1, { error: "Add a description" }).max(ENTRY_DESCRIPTION_MAX_LENGTH),
  currency: z.string().regex(CURRENCY_CODE_PATTERN).optional(),
  exchangeRate: z.string().regex(EXCHANGE_RATE_PATTERN, { error: "Use a rate like 11.25" }).optional(),
  lines: z.array(lineSchema).min(MIN_ENTRY_LINES, { error: "An entry needs at least two lines" }),
});

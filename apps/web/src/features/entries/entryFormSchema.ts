import { CURRENCIES } from "@spiich/shared";
import { z } from "zod";
import { isValidAmount } from "@/lib/money/isValidAmount.ts";
import { MIN_LINES } from "./constants.ts";

const amountField = z
  .string()
  .refine((value) => value === "" || isValidAmount(value), { error: "Enter an amount like 2400.00" });

const lineSchema = z
  .object({
    accountId: z.string().min(1, { error: "Choose an account" }),
    debit: amountField,
    credit: amountField,
    memo: z.string(),
  })
  .refine((line) => (line.debit === "") !== (line.credit === ""), {
    error: "Enter a debit or a credit, not both",
    path: ["debit"],
  });

/** No rate: accounting-api saves the stored rate on the entry's date. */
export const entryFormSchema = z.object({
  date: z.string().min(1, { error: "Choose a date" }),
  description: z.string().trim().min(1, { error: "Add a description" }),
  currency: z.enum(CURRENCIES as [string, ...string[]]),
  lines: z.array(lineSchema).min(MIN_LINES, { error: "An entry needs at least two lines" }),
});

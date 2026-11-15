import { z } from "zod";
import { reportDateSchema } from "./reportDateSchema.ts";

/** Income statement: a period from one day to another, both included. */
export const reportPeriodQuerySchema = z
  .object({ from: reportDateSchema, to: reportDateSchema })
  .refine(({ from, to }) => !from || !to || from <= to, {
    error: "The start date must be on or before the end date",
    path: ["from"],
  });

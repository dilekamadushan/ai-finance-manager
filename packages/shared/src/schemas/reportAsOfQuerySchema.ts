import { z } from "zod";
import { reportDateSchema } from "./reportDateSchema.ts";

/** Trial balance and balance sheet: the balances on one day. */
export const reportAsOfQuerySchema = z.object({ asOf: reportDateSchema });

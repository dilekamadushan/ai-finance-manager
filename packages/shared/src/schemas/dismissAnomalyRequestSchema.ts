import { z } from "zod";
import { ANOMALY_NOTE_MAX_LENGTH } from "../constants.ts";

/** "Not an anomaly", with an optional note the next check reads ("two shops that day"). */
export const dismissAnomalyRequestSchema = z.object({
  note: z.string().trim().max(ANOMALY_NOTE_MAX_LENGTH).optional(),
});

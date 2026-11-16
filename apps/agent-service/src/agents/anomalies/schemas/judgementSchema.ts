import { ANOMALY_SEVERITIES } from "@spiich/shared";
import { z } from "zod";

/** The judge's verdict on one finding; only confirmed ones become alerts, with this title and reason. */
export const judgementSchema = z.object({
  confirmed: z.boolean().describe("True only when the data clearly shows something a person should look at"),
  severity: z.enum(ANOMALY_SEVERITIES),
  title: z.string().describe("Under 8 words"),
  reason: z.string().describe("For the user: what looks wrong and the figures that show it, copied from the data"),
});

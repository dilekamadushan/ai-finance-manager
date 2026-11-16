import { ANOMALY_SEVERITIES, ANOMALY_TYPES } from "@spiich/shared";
import { z } from "zod";

/** The finder's answer: entries a person should look at, named by number; an empty list is a good answer. */
export const proposedFindingsSchema = z.object({
  findings: z.array(
    z.object({
      entryNumber: z.string().describe("The flagged entry's number, e.g. JE-1211"),
      relatedEntryNumber: z.string().optional().describe("For a duplicate: the other copy's number"),
      type: z.enum(ANOMALY_TYPES),
      severity: z.enum(ANOMALY_SEVERITIES),
      title: z.string().describe("Under 8 words, e.g. 'Groceries recorded twice'"),
      reason: z.string().describe("One or two sentences with the figures that show it, copied from the tools"),
    })
  ),
});

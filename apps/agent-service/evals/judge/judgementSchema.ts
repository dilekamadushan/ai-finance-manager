import { z } from "zod";

/** The eval judge's verdict on one reply. */
export const judgementSchema = z.object({
  answersTheQuestion: z.boolean().describe("True when the reply gives the user what they asked for"),
  reasoning: z.string().describe("One or two sentences on why"),
});

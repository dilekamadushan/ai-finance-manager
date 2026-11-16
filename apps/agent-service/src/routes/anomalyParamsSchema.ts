import { z } from "zod";

export const anomalyParamsSchema = z.object({ anomalyId: z.uuid({ error: "Not a valid alert id" }) });

import { z } from "zod";

export const entryParamsSchema = z.object({ entryId: z.uuid({ error: "Not a valid entry id" }) });

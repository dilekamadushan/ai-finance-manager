import { z } from "zod";

export const accountParamsSchema = z.object({ accountId: z.uuid() });

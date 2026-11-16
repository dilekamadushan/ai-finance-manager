import { z } from "zod";
import { ANOMALY_STATUS_FILTERS } from "../constants.ts";

export const listAnomaliesQuerySchema = z.object({ status: z.enum(ANOMALY_STATUS_FILTERS).default("open") });

import { logContext } from "./logContext.ts";

export const getCorrelationId = () => logContext.getStore()?.correlationId ?? null;

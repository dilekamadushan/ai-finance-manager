import type { MCPClient } from "@mastra/mcp";
import type { CALCULATION_OPERATIONS } from "./constants.ts";

/** `accountingApiKey` authenticates agent-service to accounting-mcp; each call says which user it acts for. */
export type McpToolLoaderOptions = { url: string; timeoutMs: number; apiKey: string };

export type McpTools = Awaited<ReturnType<MCPClient["listToolsets"]>>[string];

export type CalculationOperation = (typeof CALCULATION_OPERATIONS)[number];

export type Calculation = { operation: CalculationOperation; values: string[] };

import type { MCPClient } from "@mastra/mcp";
import type { CALCULATION_OPERATIONS } from "./constants.ts";

export type McpToolLoaderOptions = { url: string; timeoutMs: number };

export type McpTools = Awaited<ReturnType<MCPClient["listToolsets"]>>[string];

export type CalculationOperation = (typeof CALCULATION_OPERATIONS)[number];

export type Calculation = { operation: CalculationOperation; values: string[] };

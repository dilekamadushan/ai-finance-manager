import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { calculate } from "./calculate.ts";
import { CALCULATE_TOOL, CALCULATION_OPERATIONS, DECIMAL_PATTERN, MIN_CALCULATION_VALUES } from "./constants.ts";

/** Does the arithmetic the model must not do in its head; its result is evidence for the figures check. */
export const calculateTool = createTool({
  id: CALCULATE_TOOL,
  description:
    "Exact arithmetic on amounts. Use it for every sum, difference, % change, average or split instead of " +
    "calculating yourself. add, multiply and average take two or more values; subtract takes the first value " +
    "minus the rest; divide takes [amount, divisor]; percentChange takes [from, to] and returns the change in %.",
  inputSchema: z.object({
    operation: z.enum(CALCULATION_OPERATIONS),
    values: z
      .array(z.string().regex(DECIMAL_PATTERN, "Plain numbers like 12000 or -350.25"))
      .min(MIN_CALCULATION_VALUES)
      .describe("The numbers, as plain decimal strings, taken from tool results or the user"),
  }),
  execute: async (calculation) => ({ ...calculation, result: calculate(calculation) }),
});

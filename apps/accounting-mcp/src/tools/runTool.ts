import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { AccountingApiError } from "../clients/AccountingApiError.ts";
import { UNEXPECTED_TOOL_ERROR } from "./constants.ts";
import type { ToolRun } from "./types.ts";

const buildErrorText = (error: AccountingApiError) => {
  const fields = error.fieldErrors.map(({ field, message }) => `- ${field}: ${message}`);
  const reference = error.correlationId ? [`(reference ${error.correlationId})`] : [];

  return [error.message, ...fields, ...reference].join("\n");
};

/**
 * API errors become tool errors with the API's message and field errors, so the model can correct itself.
 * Anything else (a bug) is logged and reported without internal details.
 */
export const runTool = async ({ toolName, logger }: ToolRun, work: () => Promise<CallToolResult>) => {
  try {
    return await work();
  } catch (error) {
    // Already logged by the client where the call failed.
    if (error instanceof AccountingApiError) {
      return { isError: true, content: [{ type: "text", text: buildErrorText(error) }] } satisfies CallToolResult;
    }

    logger.error({ err: error, toolName }, "tool call failed");

    return { isError: true, content: [{ type: "text", text: UNEXPECTED_TOOL_ERROR }] } satisfies CallToolResult;
  }
};

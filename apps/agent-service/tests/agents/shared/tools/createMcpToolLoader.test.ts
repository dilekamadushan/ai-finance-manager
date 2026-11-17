import { describe, expect, it } from "vitest";
import { createMcpToolLoader } from "../../../../src/agents/shared/tools/createMcpToolLoader.ts";
import { McpToolsUnavailableError } from "../../../../src/errors/McpToolsUnavailableError.ts";
import { findClosedPortUrl } from "../../../helpers/findClosedPortUrl.ts";
import { TEST_SERVICE_API_KEY } from "../../../../../accounting-api/tests/helpers/constants.ts";

const MCP_TIMEOUT_MS = 2_000;

describe("createMcpToolLoader", () => {
  it("fails with McpToolsUnavailableError when accounting-mcp is down, and tries again on the next call", async () => {
    const url = await findClosedPortUrl();
    const toolLoader = createMcpToolLoader({ url, timeoutMs: MCP_TIMEOUT_MS, serviceApiKey: TEST_SERVICE_API_KEY });

    const firstFailure = await toolLoader.loadTools().catch((error: unknown) => error);
    const secondFailure = await toolLoader.loadTools().catch((error: unknown) => error);

    expect(firstFailure).toBeInstanceOf(McpToolsUnavailableError);
    expect(firstFailure).toMatchObject({ url });
    // A kept failure would reject with the same error again; a new attempt makes a new one.
    expect(secondFailure).toBeInstanceOf(McpToolsUnavailableError);
    expect(secondFailure).not.toBe(firstFailure);

    await toolLoader.close();
  });
});

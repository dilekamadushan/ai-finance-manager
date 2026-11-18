import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/config/loadConfig.ts";

const REQUIRED = {
  DATABASE_URL: "postgres://agent_service:agent_service@localhost:5433/agent",
  ACCOUNTING_MCP_URL: "http://localhost:8080/mcp",
  ACCOUNTING_API_URL: "http://localhost:8080",
  ACCOUNTING_API_KEY: "test-service-api-key-0123456789abcdef",
};

describe("loadConfig", () => {
  it("refuses to start without an Anthropic API key", () => {
    expect(() => loadConfig(REQUIRED)).toThrow(/ANTHROPIC_API_KEY: is required/);
    expect(() => loadConfig({ ...REQUIRED, ANTHROPIC_API_KEY: "  " })).toThrow(/ANTHROPIC_API_KEY/);
  });

  it("uses the configured model and default limits", () => {
    const config = loadConfig({ ...REQUIRED, ANTHROPIC_API_KEY: "key" });

    expect(config.llm).toEqual({ apiKey: "key", model: "claude-sonnet-5" });
    expect(config.agentLimits).toMatchObject({ maxSteps: 6, modelMaxRetries: 2 });
  });

  it("refuses to start without a accounting API key long enough not to be guessed", () => {
    const withoutAccountingApiKey = {
      DATABASE_URL: REQUIRED.DATABASE_URL,
      ACCOUNTING_MCP_URL: REQUIRED.ACCOUNTING_MCP_URL,
      ACCOUNTING_API_URL: REQUIRED.ACCOUNTING_API_URL,
      ANTHROPIC_API_KEY: "key",
    };

    expect(() => loadConfig(withoutAccountingApiKey)).toThrow(/ACCOUNTING_API_KEY/);
    expect(() => loadConfig({ ...withoutAccountingApiKey, ACCOUNTING_API_KEY: "short" })).toThrow(/ACCOUNTING_API_KEY/);
  });
});

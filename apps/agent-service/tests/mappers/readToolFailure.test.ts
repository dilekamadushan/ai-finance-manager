import { describe, expect, it } from "vitest";
import { readToolFailure } from "../../src/mappers/readToolFailure.ts";

describe("readToolFailure", () => {
  it("reads a tool that threw, an MCP tool's error included", () => {
    const chunk = {
      type: "tool-error",
      payload: { toolName: "create_draft_entry", error: new Error("Account not found") },
    };

    expect(readToolFailure(chunk)).toEqual({ toolName: "create_draft_entry", reason: "Account not found" });
  });

  it("reads input Mastra rejected, keeping the reason and dropping the model's input", () => {
    const message =
      'Tool input validation failed for calculate.\n- values.0: Plain numbers\n\nProvided arguments: { "values": ["12,000"] }';
    const chunk = { type: "tool-result", payload: { toolName: "calculate", result: { error: true, message } } };

    expect(readToolFailure(chunk)).toEqual({
      toolName: "calculate",
      reason: "Tool input validation failed for calculate.\n- values.0: Plain numbers",
    });
  });

  it("is null for a tool that returned its result, and for other chunks", () => {
    const result = { operation: "add", values: ["1", "2"], result: "3.0000" };

    expect(readToolFailure({ type: "tool-result", payload: { toolName: "calculate", result } })).toBeNull();
    expect(readToolFailure({ type: "tool-call", payload: { toolName: "calculate" } })).toBeNull();
  });
});

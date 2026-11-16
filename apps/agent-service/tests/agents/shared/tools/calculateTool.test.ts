import { describe, expect, it } from "vitest";
import { calculateTool } from "../../../../src/agents/shared/tools/calculateTool.ts";

const isAccepted = async (input: unknown) => {
  const validation = await calculateTool.inputSchema!["~standard"].validate(input);

  return !validation.issues;
};

describe("calculateTool", () => {
  it("accepts plain decimal strings and refuses formatted amounts, a single value or an unknown operation", async () => {
    expect(await isAccepted({ operation: "add", values: ["12000", "-350.25"] })).toBe(true);
    expect(await isAccepted({ operation: "add", values: ["12,000", "1"] })).toBe(false);
    expect(await isAccepted({ operation: "add", values: ["SEK 100", "1"] })).toBe(false);
    expect(await isAccepted({ operation: "add", values: ["100"] })).toBe(false);
    expect(await isAccepted({ operation: "sqrt", values: ["100", "1"] })).toBe(false);
  });
});

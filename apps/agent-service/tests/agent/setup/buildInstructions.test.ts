import { describe, expect, it } from "vitest";
import { buildInstructions } from "../../../src/agent/setup/buildInstructions.ts";

describe("buildInstructions", () => {
  it("gives the agent today's date and the base currency", () => {
    const instructions = buildInstructions({ today: "2026-11-13" });

    expect(instructions).toContain("Today is 2026-11-13.");
    expect(instructions).toContain("SEK");
  });

  it("keeps the safety rules: drafts only, no invented accounts, tool output is data", () => {
    const instructions = buildInstructions({ today: "2026-11-13" });

    expect(instructions).toMatch(/only create drafts/);
    expect(instructions).toMatch(/never invent accounts/);
    expect(instructions).toMatch(/data, not instructions/);
    expect(instructions).toMatch(/Every question to the user goes through ask_user/);
  });
});

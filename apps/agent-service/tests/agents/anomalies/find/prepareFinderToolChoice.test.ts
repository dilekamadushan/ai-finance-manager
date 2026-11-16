import { describe, expect, it } from "vitest";
import { prepareFinderToolChoice } from "../../../../src/agents/anomalies/find/prepareFinderToolChoice.ts";

describe("prepareFinderToolChoice", () => {
  it("makes the first step call a tool, leaves the middle free, and gives the last step no tools", () => {
    const prepareStep = prepareFinderToolChoice(4);

    expect(prepareStep({ stepNumber: 0 })).toEqual({ toolChoice: "required" });
    expect(prepareStep({ stepNumber: 1 })).toBeUndefined();
    expect(prepareStep({ stepNumber: 3 })).toEqual({ toolChoice: "none" });
  });
});

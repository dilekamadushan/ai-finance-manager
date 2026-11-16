import { describe, expect, it } from "vitest";
import { prepareToolCallChoiceForLastStep } from "../../../../src/agents/shared/limits/prepareToolCallChoiceForLastStep.ts";

describe("prepareLastStep", () => {
  it("turns tools off for the last allowed model call only", () => {
    const prepare = prepareToolCallChoiceForLastStep(3);

    expect(prepare({ stepNumber: 0 })).toBeUndefined();
    expect(prepare({ stepNumber: 1 })).toBeUndefined();
    expect(prepare({ stepNumber: 2 })).toEqual({ toolChoice: "none" });
  });
});

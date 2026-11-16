import { prepareToolCallChoiceForLastStep } from "../../shared/limits/prepareToolCallChoiceForLastStep.ts";

/** The finder must call a tool first, and answer without tools on its last step. */
export const prepareFinderToolChoice =
  (maxSteps: number) =>
  ({ stepNumber }: { stepNumber: number }) => {
    if (stepNumber === 0) return { toolChoice: "required" as const };

    return prepareToolCallChoiceForLastStep(maxSteps)({ stepNumber });
  };

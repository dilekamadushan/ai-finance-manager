// The last allowed model call gets no tools, so the model has to answer with what it has
export const prepareToolCallChoiceForLastStep =
  (maxSteps: number) =>
  ({ stepNumber }: { stepNumber: number }) =>
    stepNumber >= maxSteps - 1 ? { toolChoice: "none" as const } : undefined;

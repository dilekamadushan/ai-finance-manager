/** A tool result as evidence, named by its tool, so the verifier can tell a calculation from the records. */
export const buildToolEvidence = (toolName: string, result: unknown) =>
  `${toolName} returned: ${JSON.stringify(result ?? null)}`;

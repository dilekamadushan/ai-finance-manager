/** A tool call that failed and why; the model sees the same reason and carries on. */
export type ToolFailure = { toolName: string; reason: string };

/** What Mastra returns, instead of running the tool, when the model's input doesn't match the tool's schema. */
export type RejectedToolInput = { error: true; message: string };

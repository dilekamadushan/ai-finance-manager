import type { AgentQuestion } from "@spiich/shared";

/** ask_user's arguments as a question with its answer options; missing parts become empty. */
export const readAgentQuestion = (args: unknown): AgentQuestion => {
  const { question, options } = (args ?? {}) as { question?: unknown; options?: unknown };

  return { question: String(question ?? ""), options: Array.isArray(options) ? options.map(String) : [] };
};

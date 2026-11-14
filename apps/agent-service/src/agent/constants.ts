export const AGENT_ID = "tally-bookkeeper";
export const AGENT_NAME = "Tally";

export const MEMORY_LAST_MESSAGES = 20;

/** Mastra's built-in tool that updates the user profile; internal, so the UI doesn't show it as a step. */
export const HIDDEN_TOOLS: readonly string[] = ["updateWorkingMemory"];

export const ISO_DATE_LENGTH = 10;

/** Mastra's finish reasons for the last model call that change how a reply ends. */
export const FINISH_REASONS = { toolCalls: "tool-calls", length: "length", contentFilter: "content-filter" } as const;

export const CUT_OFF_TEXT =
  "\n\nMy answer was cut off because it got too long. Try asking for less at once, or fill in the form yourself.";

export const NO_ANSWER_TEXT = "I couldn't give an answer to that. Try rephrasing it, or fill in the form yourself.";

export const LIMIT_REACHED_TEXT =
  "I couldn't finish this within my limit of steps. Try saying it in one sentence, or fill in the form yourself.";

export const WORKING_MEMORY_TEMPLATE = `# About this user
- Account nicknames (e.g. "the card" = 2890 Company card):
- Regular counterparties and their accounts:
- Preferences (language, level of detail):
`;

export const FIGURE_PATTERN = /\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;

export const MIN_FIGURE_DIGITS = 3;

export const UNSUPPORTED_FIGURES_TEXT = "⚠️ Check before posting: I couldn't match these figures to your records:";

import { describe, expect, it } from "vitest";
import { readPlainTextQuestion } from "../../../../src/agents/accounting/reply/readPlainTextQuestion.ts";
import type { ReplySummary } from "../../../../src/agents/accounting/types.ts";

const ASKING_ANSWER = "I can help with that. What was the payment for, and how much was it?";

const buildSummary = (overrides: Partial<ReplySummary>): ReplySummary => ({
  toolsUsed: [],
  asked: false,
  drafted: false,
  suggested: false,
  answer: ASKING_ANSWER,
  evidence: [],
  ...overrides,
});

describe("readPlainTextQuestion", () => {
  it("reads the last sentence of an Add with AI reply that ends with a question", () => {
    expect(readPlainTextQuestion(buildSummary({}), "entry")).toBe("What was the payment for, and how much was it?");
  });

  it("is null when the reply doesn't end with a question", () => {
    expect(readPlainTextQuestion(buildSummary({ answer: "Drafted rent for 12,000.00 SEK." }), "entry")).toBeNull();
  });

  it("is null when the reply already asked, saved a draft, or is an Ask AI answer", () => {
    expect(readPlainTextQuestion(buildSummary({ asked: true }), "entry")).toBeNull();
    expect(readPlainTextQuestion(buildSummary({ drafted: true }), "entry")).toBeNull();
    expect(readPlainTextQuestion(buildSummary({}), "chat")).toBeNull();
  });
});

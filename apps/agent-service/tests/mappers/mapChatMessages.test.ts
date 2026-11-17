import { describe, expect, it } from "vitest";
import { mapChatMessages } from "../../src/mappers/mapChatMessages.ts";
import type { StoredMessage } from "../../src/mappers/types.ts";
import { buildEntry } from "../helpers/buildEntry.ts";

const buildStored = (role: string, parts: unknown[]) =>
  ({ id: crypto.randomUUID(), role, createdAt: new Date(), content: { format: 2, parts } }) as unknown as StoredMessage;

const buildTextPart = (value: string) => ({ type: "text", text: value });

const buildToolPart = (toolName: string, args: unknown, result?: unknown) => ({
  type: "tool-invocation",
  toolInvocation: { state: "result", toolCallId: "call-1", toolName, args, result },
});

describe("mapChatMessages", () => {
  it("keeps the user's text and the agent's answer, and drops other roles", () => {
    const messages = mapChatMessages([
      buildStored("system", [buildTextPart("instructions")]),
      buildStored("user", [buildTextPart("what did we pay for rent?")]),
      buildStored("assistant", [buildToolPart("list_accounts", {}, {}), buildTextPart("You paid 12,000 SEK.")]),
    ]);

    expect(messages).toEqual([
      { id: expect.any(String), role: "user", text: "what did we pay for rent?", question: null, results: [] },
      { id: expect.any(String), role: "assistant", text: "You paid 12,000 SEK.", question: null, results: [] },
    ]);
  });

  it("keeps a search's entries as a result, and a question with its options as the text", () => {
    const entry = buildEntry();
    const [searched, asked] = mapChatMessages([
      buildStored("assistant", [
        buildToolPart("search_transactions", { search: "rent" }, { structuredContent: { items: [entry], total: 1 } }),
        buildTextPart("Found one."),
      ]),
      buildStored("user", [buildTextPart("and before that?")]),
      buildStored("assistant", [buildToolPart("ask_user", { question: "Which year?", options: ["2025", "2026"] })]),
    ]).filter((message) => message.role === "assistant");

    expect(searched?.results).toEqual([{ kind: "transactions", entries: [entry], total: 1 }]);

    expect(asked).toEqual({
      id: expect.any(String),
      role: "assistant",
      text: "Which year?",
      question: { question: "Which year?", options: ["2025", "2026"] },
      results: [],
    });
  });

  it("shows one reply stored over several steps as one message, under its first step's id", () => {
    const firstStep = buildStored("assistant", [buildTextPart("Let me check. ")]);
    const firstStepId = firstStep.id;
    const messages = mapChatMessages([
      buildStored("user", [buildTextPart("rent?")]),
      firstStep,
      buildStored("assistant", [buildTextPart("You paid 12,000 SEK.")]),
    ]);

    expect(messages).toHaveLength(2);
    expect(messages[1]?.text).toBe("Let me check. You paid 12,000 SEK.");
    expect(messages[1]?.id).toBe(firstStepId);
  });
});

import { describe, expect, it } from "vitest";
import { readConversationEvidence } from "../../../../src/agents/accounting/verify/readConversationEvidence.ts";
import type { StoredMessage } from "../../../../src/mappers/types.ts";

const buildStored = (role: string, parts: unknown[]) =>
  ({ id: crypto.randomUUID(), role, createdAt: new Date(), content: { format: 2, parts } }) as unknown as StoredMessage;

describe("readConversationEvidence", () => {
  it("counts the user's words and every tool result, not the agent's own answers", () => {
    const evidence = readConversationEvidence([
      buildStored("user", [{ type: "text", text: "make it 13000" }]),
      buildStored("assistant", [
        {
          type: "tool-invocation",
          toolInvocation: { state: "result", toolName: "list_accounts", args: {}, result: { code: "5010" } },
        },
        { type: "text", text: "Last rent was 7777 SEK." },
      ]),
    ]);

    expect(evidence).toEqual(["the user said: make it 13000", 'list_accounts returned: {"code":"5010"}']);
  });
});

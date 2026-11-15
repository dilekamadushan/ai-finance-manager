import type { ChatMessage } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { updateLastReply } from "@/features/agent-chat/utils/updateLastReply.ts";

const USER_MESSAGE: ChatMessage = { role: "user", text: "rent?", question: null, results: [] };

describe("updateLastReply", () => {
  it("starts the reply after the user's message", () => {
    const messages = updateLastReply([USER_MESSAGE], (reply) => ({ ...reply, text: "You" }));

    expect(messages).toEqual([USER_MESSAGE, { role: "assistant", text: "You", question: null, results: [] }]);
  });

  it("grows the reply that is already streaming instead of adding another", () => {
    const started = updateLastReply([USER_MESSAGE], (reply) => ({ ...reply, text: "You " }));
    const messages = updateLastReply(started, (reply) => ({ ...reply, text: `${reply.text}paid.` }));

    expect(messages).toHaveLength(2);
    expect(messages[1]?.text).toBe("You paid.");
  });
});

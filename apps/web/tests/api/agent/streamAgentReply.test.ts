import type { AgentStreamEvent } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { streamAgentReply } from "@/api/agent/requests/streamAgentReply.ts";
import { mockFetch } from "../../helpers/mockFetch.ts";

const PATH = "/agent/conversations/c-1/messages";

const readReplyEvents = async () => {
  const events: AgentStreamEvent[] = [];

  await streamAgentReply({ conversationId: "c-1", text: "pay rent 200", onAgentEvent: (event) => events.push(event) });

  return events;
};

describe("streamAgentReply", () => {
  it("hands every event to the caller in order and sends the message", async () => {
    const requests = mockFetch([
      {
        method: "POST",
        path: PATH,
        sseEvents: [
          { type: "tool", name: "list_accounts", status: "started" },
          { type: "text", delta: "Drafted." },
          { type: "done", end: "answered" },
        ],
      },
    ]);

    expect(await readReplyEvents()).toEqual([
      { type: "tool", name: "list_accounts", status: "started" },
      { type: "text", delta: "Drafted." },
      { type: "done", end: "answered" },
    ]);

    expect(requests[0]?.body).toEqual({ text: "pay rent 200" });
  });

  it("throws an ApiError when the reply can't start (e.g. AI not set up)", async () => {
    mockFetch([{ method: "POST", path: PATH, status: 503, body: { title: "AI unavailable", status: 503 } }]);

    await expect(readReplyEvents()).rejects.toMatchObject({ status: 503 });
  });

  it("reports a stream that ends without done or error as cut off", async () => {
    mockFetch([{ method: "POST", path: PATH, sseEvents: [{ type: "text", delta: "Draf" }] }]);

    expect((await readReplyEvents()).at(-1)).toMatchObject({
      type: "error",
      message: expect.stringContaining("cut off"),
    });
  });
});

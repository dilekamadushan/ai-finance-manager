import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { type PropsWithChildren, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/app/createQueryClient.ts";
import { useAgentChat } from "@/features/agent-chat/hooks/useAgentChat.ts";

const CONVERSATIONS_PATH = "/agent/conversations";

/** Answers start requests and opens reply streams that never end, so a reply stays open; records each reply's signal. */
const mockOpenStreams = () => {
  const replySignals: AbortSignal[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init: RequestInit = {}) => {
      if (path === CONVERSATIONS_PATH) {
        return Response.json({ id: "c-new", title: null, type: "chat", createdAt: "", updatedAt: "" }, { status: 201 });
      }

      replySignals.push(init.signal as AbortSignal);

      return new Response(new ReadableStream({ start: () => undefined }), {
        headers: { "content-type": "text/event-stream" },
      });
    })
  );

  return replySignals;
};

const QueryClientWrapper = ({ children }: PropsWithChildren) => {
  const [queryClient] = useState(createQueryClient);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};

const renderAgentChat = (conversationId: string | null) =>
  renderHook(
    () =>
      useAgentChat({
        conversationType: "chat",
        conversationId,
        onConversationStarted: vi.fn(),
        addMessage: vi.fn(),
        updateReply: vi.fn(),
      }),
    { wrapper: QueryClientWrapper }
  );

afterEach(() => vi.unstubAllGlobals());

describe("useAgentChat", () => {
  it("stops the reply that is still open when the next message is sent", async () => {
    const replySignals = mockOpenStreams();
    const { result, unmount } = renderAgentChat("c-1");

    act(() => {
      result.current.submitMessage("first");
      result.current.submitMessage("second");
    });

    await waitFor(() => expect(replySignals).toHaveLength(2));

    expect(replySignals[0]?.aborted).toBe(true);
    expect(replySignals[1]?.aborted).toBe(false);

    unmount();

    expect(replySignals[1]?.aborted).toBe(true);
  });

  it("gives each reply its own signal, also when the first message has to start the conversation", async () => {
    const replySignals = mockOpenStreams();
    const { result, unmount } = renderAgentChat(null);

    act(() => {
      result.current.submitMessage("first");
      result.current.submitMessage("second");
    });

    await waitFor(() => expect(replySignals).toHaveLength(2));

    expect(replySignals[0]).not.toBe(replySignals[1]);
    expect(replySignals.filter((signal) => signal.aborted)).toHaveLength(1);

    unmount();
  });
});

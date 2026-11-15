import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ChatView } from "@/features/agent-chat/index.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

const CONVERSATIONS_PATH = "/agent/conversations";
const RENT_ENTRY = buildEntry({ id: "entry-rent", number: "JE-1006", description: "Office rent, November" });
const RENT_RESULT = { kind: "transactions", entries: [RENT_ENTRY], total: 1 };
const RENT_CHAT = {
  id: "c-1",
  title: "When did we last pay rent?",
  type: "chat",
  createdAt: "2026-11-15T09:00:00.000Z",
  updatedAt: "2026-11-15T09:00:00.000Z",
};
const RENT_HISTORY = [
  { role: "user", text: "When did we last pay rent?", question: null, results: [] },
  { role: "assistant", text: "On **Nov 3** you paid the November rent.", question: null, results: [RENT_RESULT] },
];

const readLocation = () => screen.getByTestId("location").textContent;

describe("Ask AI", () => {
  it("lists earlier chats and opens one with its history and the entries it found", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: CONVERSATIONS_PATH, body: [RENT_CHAT] },
      { method: "GET", path: `${CONVERSATIONS_PATH}/c-1/messages`, body: RENT_HISTORY },
    ]);

    renderWithProviders(<ChatView />, { route: "/chat" });
    await user.click(await screen.findByRole("button", { name: "When did we last pay rent?" }));

    expect(await screen.findByText("Nov 3")).toHaveProperty("tagName", "STRONG");
    expect(readLocation()).toBe("/chat?conversationId=c-1");

    const found = screen.getByRole("list", { name: "Entries found" });

    expect(within(found).getByRole("link", { name: /Office rent, November/ })).toHaveAttribute(
      "href",
      "/transactions?selected=entry-rent"
    );
  });

  it("starts a chat on the first question, streams the answer with what it found, and keeps it in the URL", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: CONVERSATIONS_PATH, body: [] },
      { method: "POST", path: CONVERSATIONS_PATH, status: 201, body: { ...RENT_CHAT, id: "c-2", title: null } },
      {
        method: "POST",
        path: `${CONVERSATIONS_PATH}/c-2/messages`,
        sseEvents: [
          { type: "tool", name: "search_transactions", status: "started" },
          { type: "tool", name: "search_transactions", status: "finished" },
          { type: "result", result: RENT_RESULT },
          { type: "text", delta: "You paid rent on Nov 3." },
          { type: "done", end: "answered" },
        ],
      },
    ]);

    renderWithProviders(<ChatView />, { route: "/chat" });
    await user.type(screen.getByLabelText("Ask about your finances"), "When did we last pay rent?");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("You paid rent on Nov 3.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Office rent, November/ })).toBeInTheDocument();
    expect(readLocation()).toBe("/chat?conversationId=c-2");

    expect(requests.find((request) => request.url === CONVERSATIONS_PATH && request.method === "POST")?.body).toEqual({
      type: "chat",
    });
  });

  it("opens an empty thread for a new chat", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: CONVERSATIONS_PATH, body: [RENT_CHAT] },
      { method: "GET", path: `${CONVERSATIONS_PATH}/c-1/messages`, body: RENT_HISTORY },
    ]);

    renderWithProviders(<ChatView />, { route: "/chat?conversationId=c-1" });

    expect(await screen.findByText(/you paid the November rent/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "New chat" }));

    expect(screen.queryByText(/you paid the November rent/)).not.toBeInTheDocument();
    expect(screen.getByText(/Ask about your finances, e.g./)).toBeInTheDocument();
    expect(readLocation()).toBe("/chat");
  });
});

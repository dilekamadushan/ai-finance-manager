import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { NewEntryView } from "@/features/entries/index.ts";
import { useEntryDraftStore } from "@/features/entries/store/useEntryDraftStore.ts";
import { buildEntry } from "../../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../../helpers/renderWithProviders.tsx";
import { testAccounts } from "../../../../fixtures.ts";

const CONVERSATION = { id: "c-1", title: null, type: "entry", createdAt: "", updatedAt: "" };
const MESSAGES_PATH = "/agent/conversations/c-1/messages";
const AI_DRAFT = buildEntry({
  id: "draft-1",
  number: "JE-1062",
  status: "draft",
  description: "Office rent paid",
  total: "200.0000",
  postedAt: null,
  lines: [
    { accountId: "acc-6000", side: "debit", amount: "200.0000", memo: null },
    { accountId: "acc-1010", side: "credit", amount: "200.0000", memo: null },
  ],
});

const sendMessage = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.type(await screen.findByLabelText("Describe a transaction"), text);
  await user.click(screen.getByRole("button", { name: "Send" }));
};

afterEach(() => useEntryDraftStore.getState().clearConversationAndDraft());

describe("Add with AI", () => {
  it("streams the reply, puts the AI's draft in the form, and posting posts that same draft", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/agent/conversations", status: 201, body: CONVERSATION },
      {
        method: "POST",
        path: MESSAGES_PATH,
        sseEvents: [
          { type: "tool", name: "create_draft_entry", status: "started" },
          { type: "draft", entry: AI_DRAFT },
          { type: "text", delta: "Drafted JE-1062 from your " },
          { type: "text", delta: "business account." },
          { type: "done", end: "answered" },
        ],
      },
      { method: "POST", path: "/api/entries/draft-1/post", body: { ...AI_DRAFT, status: "posted" } },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "I paid 200 SEK office rent");

    expect(await screen.findByText("Drafted JE-1062 from your business account.")).toBeInTheDocument();
    expect(screen.getByText("Draft · suggested by AI")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /^Description/ })).toHaveValue("Office rent paid");
    expect(screen.getByText("Balanced.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Post entry" }));

    expect(await screen.findByText("Posted JE-1062")).toBeInTheDocument();
    expect(requests.some((request) => request.url === "/api/entries" && request.method === "POST")).toBe(false);
  });

  it("shows the agent's question with answer buttons, and an answer continues the same conversation", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/agent/conversations", status: 201, body: CONVERSATION },
      {
        method: "POST",
        path: MESSAGES_PATH,
        sseEvents: [
          { type: "question", question: "Paid from which account?", options: ["1010 Checking", "2110 Card"] },
          { type: "done", end: "asked" },
        ],
      },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "paid rent 200");
    await user.click(await screen.findByRole("button", { name: "1010 Checking" }));

    const messagePosts = requests.filter((request) => request.url === MESSAGES_PATH);

    expect(messagePosts.map((request) => request.body)).toEqual([{ text: "paid rent 200" }, { text: "1010 Checking" }]);
    expect(requests.filter((request) => request.url === "/agent/conversations")).toHaveLength(1);
  });

  it("offers the manual form when the AI isn't available", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/agent/conversations", status: 503, body: { title: "AI unavailable", status: 503 } },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "pay rent");

    expect(await screen.findByText("AI is unavailable right now.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Use the manual form" })).toBeInTheDocument();
  });

  it("shows a reply error with its reference", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/agent/conversations", status: 201, body: CONVERSATION },
      {
        method: "POST",
        path: MESSAGES_PATH,
        sseEvents: [{ type: "error", message: "The AI service is busy right now.", correlationId: "abc-1" }],
      },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "pay rent");

    expect(await screen.findByText("The AI service is busy right now. (reference abc-1)")).toBeInTheDocument();
  });
});

import { screen, waitFor } from "@testing-library/react";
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

const DRAFT_STREAM = [
  { type: "draft", entry: AI_DRAFT },
  { type: "text", delta: "Drafted JE-1062." },
  { type: "done", end: "answered" },
];

/** The AI drafts JE-1062; `extraRoutes` answer what the form does with it next. */
const mockAiDraft = (extraRoutes: Parameters<typeof mockFetch>[0] = []) =>
  mockFetch([
    { method: "GET", path: "/api/accounts", body: testAccounts },
    { method: "POST", path: "/agent/conversations", status: 201, body: CONVERSATION },
    { method: "POST", path: MESSAGES_PATH, sseEvents: DRAFT_STREAM },
    ...extraRoutes,
  ]);

const fillDescription = async (user: ReturnType<typeof userEvent.setup>, description: string) => {
  const descriptionInput = screen.getByRole("textbox", { name: /^Description/ });

  await user.clear(descriptionInput);
  await user.type(descriptionInput, description);
};

describe("Add with AI", () => {
  it("starts with the description it was opened with (e.g. from the dashboard), ready to send", async () => {
    mockAiDraft();
    renderWithProviders(<NewEntryView />, { route: "/entries/new?mode=ai&description=Paid+2%2C400+rent" });

    expect(await screen.findByLabelText("Describe a transaction")).toHaveValue("Paid 2,400 rent");
  });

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

  it("shows the AI's unchanged draft as already saved instead of offering to save it again", async () => {
    const user = userEvent.setup();

    mockAiDraft();
    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "I paid 200 SEK office rent");

    expect(await screen.findByText("Saved as draft JE-1062. Post it, or change it first.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save as draft" })).not.toBeInTheDocument();
  });

  it("updates an edited AI draft in place and posts that same entry, never a second one", async () => {
    const user = userEvent.setup();
    const requests = mockAiDraft([
      { method: "PUT", path: "/api/entries/draft-1", body: { ...AI_DRAFT, description: "Office rent, November" } },
      { method: "POST", path: "/api/entries/draft-1/post", body: { ...AI_DRAFT, status: "posted" } },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "I paid 200 SEK office rent");
    await screen.findByText("Draft · suggested by AI");
    await fillDescription(user, "Office rent, November");
    await user.click(screen.getByRole("button", { name: "Post entry" }));

    // Exactly one update and one post of the same draft; the toast library keeps earlier tests' toasts for a while.
    await waitFor(() =>
      expect(requests.filter((request) => request.url === "/api/entries/draft-1/post")).toHaveLength(1)
    );

    expect((await screen.findAllByText("Posted JE-1062")).length).toBeGreaterThan(0);

    const update = requests.find((request) => request.method === "PUT");

    expect(update?.url).toBe("/api/entries/draft-1");
    expect(update?.body).toMatchObject({ description: "Office rent, November" });
    expect(requests.filter((request) => request.method === "PUT")).toHaveLength(1);
    expect(requests.some((request) => request.url === "/api/entries" && request.method === "POST")).toBe(false);
  });

  it("saves an edited AI draft by updating it, without posting", async () => {
    const user = userEvent.setup();
    const requests = mockAiDraft([
      { method: "PUT", path: "/api/entries/draft-1", body: { ...AI_DRAFT, description: "Office rent, November" } },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new" });
    await sendMessage(user, "I paid 200 SEK office rent");
    await screen.findByText("Draft · suggested by AI");
    await fillDescription(user, "Office rent, November");
    await user.click(screen.getByRole("button", { name: "Save as draft" }));

    expect(await screen.findByText("Saved draft JE-1062")).toBeInTheDocument();
    expect(requests.filter((request) => request.method === "PUT")).toHaveLength(1);
    expect(requests.some((request) => request.url.endsWith("/post"))).toBe(false);
  });
});

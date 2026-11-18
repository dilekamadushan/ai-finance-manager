import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NewEntryView } from "@/features/entries/index.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";
import type { RecordedRequest } from "../../../helpers/types.ts";
import { testAccounts } from "../../../fixtures.ts";

const AFTER_POSTING_PATH = "/agent/anomalies/detection-runs/after-posting";

const countCheckRequests = (requests: RecordedRequest[]) =>
  requests.filter((request) => request.url === AFTER_POSTING_PATH).length;

const fillRentEntry = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(await screen.findByLabelText("Description"), "Office rent, December");
  await user.selectOptions(screen.getByLabelText("Account, line 1"), "acc-6000");
  await user.type(screen.getByLabelText("Debit, line 1"), "1200");
  await user.selectOptions(screen.getByLabelText("Account, line 2"), "acc-1010");
  await user.type(screen.getByLabelText("Credit, line 2"), "1200");
};

describe("NewEntryView, manual entry", () => {
  it("posts a balanced entry, confirms it and resets the form", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/api/entries", status: 201, body: buildEntry({ number: "JE-1017" }) },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new?mode=manual" });
    await fillRentEntry(user);

    expect(screen.getByText("Balanced.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Post entry" }));

    expect(await screen.findByText("Posted JE-1017")).toBeInTheDocument();

    const post = requests.find((request) => request.method === "POST")!;

    expect(post.headers.get("Idempotency-Key")).toBeTruthy();

    expect(post.body).toMatchObject({
      description: "Office rent, December",
      currency: "SEK",
      lines: [
        { accountId: "acc-6000", side: "debit", amount: "1200" },
        { accountId: "acc-1010", side: "credit", amount: "1200" },
      ],
    });

    expect(post.body).not.toHaveProperty("exchangeRate");
    expect(screen.getByLabelText("Description")).toHaveValue("");
    expect(screen.getByText(/Enter the amounts/)).toBeInTheDocument();
  });

  it("asks for an anomaly check after posting, but not after saving a draft", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/api/entries", status: 201, body: buildEntry({ number: "JE-1018" }) },
      {
        method: "POST",
        path: "/api/entries/drafts",
        status: 201,
        body: buildEntry({ number: "JE-1019", status: "draft" }),
      },
      { method: "POST", path: AFTER_POSTING_PATH, status: 202, body: { status: "scheduled" } },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new?mode=manual" });
    await fillRentEntry(user);
    await user.click(screen.getByRole("button", { name: "Save as draft" }));
    await screen.findByText("Saved draft JE-1019");

    expect(countCheckRequests(requests)).toBe(0);

    await fillRentEntry(user);
    await user.click(screen.getByRole("button", { name: "Post entry" }));
    await screen.findByText("Posted JE-1018");

    await waitFor(() => expect(countCheckRequests(requests)).toBe(1));
  });

  it("puts the API's field errors on the form and keeps what was typed", async () => {
    const user = userEvent.setup();
    const invalid = {
      title: "Invalid request",
      status: 400,
      detail: "Invalid request",
      errors: [{ field: "description", message: "Description is too long" }],
    };

    mockFetch([
      { method: "GET", path: "/api/accounts", body: testAccounts },
      { method: "POST", path: "/api/entries", status: 400, body: invalid },
    ]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new?mode=manual" });
    await fillRentEntry(user);
    await user.click(screen.getByRole("button", { name: "Post entry" }));

    const messages = await screen.findAllByText("Description is too long");

    expect(messages.some((message) => message.getAttribute("role") === "alert")).toBe(true);
    expect(screen.getByRole("textbox", { name: /^Description/ })).toHaveValue("Office rent, December");
  });

  it("explains when the accounts can't be loaded", async () => {
    mockFetch([{ method: "GET", path: "/api/accounts", status: 503, body: { title: "Unavailable", status: 503 } }]);

    renderWithProviders(<NewEntryView />, { route: "/entries/new?mode=manual" });

    expect(await screen.findByText("Couldn't load accounts")).toBeInTheDocument();
  });
});

const CORRECTIONS_URL = "/agent/conversations/c-1/corrections";

const AI_DRAFT = buildEntry({
  id: "entry-1",
  number: "JE-1060",
  status: "draft",
  description: "Office supplies from Clas Ohlson",
  postedAt: null,
});

const mockAiDraftRoutes = () =>
  mockFetch([
    { method: "GET", path: "/api/accounts", body: testAccounts },
    { method: "POST", path: "/agent/conversations", status: 201, body: { id: "c-1", type: "entry" } },
    {
      method: "POST",
      path: "/agent/conversations/c-1/messages",
      sseEvents: [
        { type: "draft", entry: AI_DRAFT },
        { type: "done", end: "answered" },
      ],
    },
    { method: "PUT", path: "/api/entries/entry-1", body: AI_DRAFT },
    { method: "POST", path: "/api/entries/entry-1/post", body: { ...AI_DRAFT, status: "posted" } },
    { method: "POST", path: "/agent/conversations/c-1/corrections", body: {} },
  ]);

const requestAiDraft = async (user: ReturnType<typeof userEvent.setup>) => {
  renderWithProviders(<NewEntryView />, { route: "/entries/new" });

  await user.type(await screen.findByLabelText("Describe a transaction"), "Office supplies 12000 from checking");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await screen.findByText("Draft · suggested by AI");
};

describe("NewEntryView, learning from the user's corrections", () => {
  it("tells the AI the accounts the user posted its draft with, once posting has worked", async () => {
    const user = userEvent.setup();
    const requests = mockAiDraftRoutes();

    await requestAiDraft(user);
    await user.selectOptions(screen.getByLabelText("Account, line 1"), "acc-6100");
    await user.click(screen.getByRole("button", { name: "Post entry" }));

    expect(await screen.findByText("Posted JE-1060")).toBeInTheDocument();

    await waitFor(() => expect(requests.map((request) => request.url)).toContain(CORRECTIONS_URL));

    expect(requests.find((request) => request.url === CORRECTIONS_URL)?.body).toEqual({
      description: "Office supplies from Clas Ohlson",
      accounts: [
        { side: "debit", account: "6100 Office supplies" },
        { side: "credit", account: "1010 Checking" },
      ],
    });

    expect(requests.filter((request) => request.url === CORRECTIONS_URL)).toHaveLength(1);
  });

  it("sends nothing when the AI's draft is posted as it was", async () => {
    const user = userEvent.setup();
    const requests = mockAiDraftRoutes();

    await requestAiDraft(user);
    await user.click(screen.getByRole("button", { name: "Post entry" }));

    await waitFor(() => expect(requests.map((request) => request.url)).toContain("/api/entries/entry-1/post"));
    await screen.findAllByText("Posted JE-1060");

    expect(requests.map((request) => request.url)).not.toContain(CORRECTIONS_URL);
  });

  it("sends nothing when only the amount changed", async () => {
    const user = userEvent.setup();
    const requests = mockAiDraftRoutes();

    await requestAiDraft(user);
    await user.clear(screen.getByLabelText("Debit, line 1"));
    await user.type(screen.getByLabelText("Debit, line 1"), "450");
    await user.clear(screen.getByLabelText("Credit, line 2"));
    await user.type(screen.getByLabelText("Credit, line 2"), "450");
    await user.click(screen.getByRole("button", { name: "Post entry" }));

    await waitFor(() => expect(requests.map((request) => request.url)).toContain("/api/entries/entry-1/post"));
    await screen.findAllByText("Posted JE-1060");

    expect(requests.map((request) => request.url)).not.toContain(CORRECTIONS_URL);
  });
});

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SUGGESTION_DEBOUNCE_MS } from "@/features/entries/constants.ts";
import { EntryForm } from "@/features/entries/components/form/EntryForm.tsx";
import { createEmptyEntryValues } from "@/features/entries/utils/createEmptyEntryValues.ts";
import { testAccounts } from "../../../../fixtures.ts";
import { mockFetch } from "../../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../../helpers/renderWithProviders.tsx";

const SUGGESTION_TIMEOUT = { timeout: 3000 };

const RENT_LINES = [
  { accountId: "acc-6000", side: "debit", reason: "same as JE-1006" },
  { accountId: "acc-1010", side: "credit", reason: "same as JE-1006" },
];

const mockSuggestionReply = (sseEvents: unknown[]) =>
  mockFetch([
    { method: "POST", path: "/agent/conversations", body: { id: "c-s1", type: "suggestion" } },
    { method: "POST", path: "/agent/conversations/c-s1/messages", sseEvents },
  ]);

const renderSuggestingForm = (suggestsAccounts = true) =>
  renderWithProviders(
    <EntryForm
      initialValues={createEmptyEntryValues()}
      accounts={testAccounts}
      suggestedByAi={false}
      suggestsAccounts={suggestsAccounts}
    />
  );

/** Long enough for the description to settle, so a request would have gone out by now. */
const finishDebounceDelay = () => new Promise((resolve) => setTimeout(resolve, SUGGESTION_DEBOUNCE_MS * 2));

const renderEntryForm = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <EntryForm
          initialValues={createEmptyEntryValues()}
          accounts={testAccounts}
          suggestedByAi={false}
          suggestsAccounts={false}
        />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("EntryForm", () => {
  it("keeps Post disabled until debits equal credits", async () => {
    const user = userEvent.setup();

    renderEntryForm();

    const post = screen.getByRole("button", { name: "Post entry" });

    expect(screen.getByText(/Enter the amounts/)).toBeInTheDocument();
    expect(screen.queryByText(/Out of balance/)).not.toBeInTheDocument();
    expect(post).toBeDisabled();

    await user.selectOptions(screen.getByLabelText("Account, line 1"), "acc-6000");
    await user.type(screen.getByLabelText("Debit, line 1"), "340");
    await user.selectOptions(screen.getByLabelText("Account, line 2"), "acc-1010");
    await user.type(screen.getByLabelText("Credit, line 2"), "300");

    expect(screen.getByText(/Out of balance by SEK\s40\.00/)).toBeInTheDocument();
    expect(post).toBeDisabled();

    await user.clear(screen.getByLabelText("Credit, line 2"));
    await user.type(screen.getByLabelText("Credit, line 2"), "340");

    expect(screen.getByText("Balanced.")).toBeInTheDocument();
    expect(post).toBeEnabled();
  });

  it("explains each line in plain language", async () => {
    const user = userEvent.setup();

    renderEntryForm();

    await user.selectOptions(screen.getByLabelText("Account, line 1"), "acc-6000");
    await user.type(screen.getByLabelText("Debit, line 1"), "2000");
    await user.selectOptions(screen.getByLabelText("Account, line 2"), "acc-1010");
    await user.type(screen.getByLabelText("Credit, line 2"), "2000");

    expect(screen.getByText(/Rent ↑ SEK\s2,000\.00/)).toBeInTheDocument();
    expect(screen.getByText(/Checking ↓ SEK\s2,000\.00/)).toBeInTheDocument();
  });
});

describe("EntryForm account suggestions", () => {
  it("suggests accounts once typing stops, and Apply fills the lines so the entry balances", async () => {
    const user = userEvent.setup();
    const requests = mockSuggestionReply([
      { type: "suggestion", lines: RENT_LINES },
      { type: "done", end: "answered" },
    ]);

    renderSuggestingForm();

    await user.type(screen.getByLabelText("Debit, line 1"), "2000");
    await user.type(screen.getByLabelText("Description"), "Office rent for December");

    const hint = await screen.findByRole("region", { name: "Suggested accounts" }, SUGGESTION_TIMEOUT);

    expect(hint).toHaveTextContent("6000 · Rent");
    expect(hint).toHaveTextContent("same as JE-1006");
    expect(screen.getByLabelText("Account, line 1")).toHaveValue("");

    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByLabelText("Account, line 1")).toHaveValue("acc-6000");
    expect(screen.getByLabelText("Account, line 2")).toHaveValue("acc-1010");
    expect(screen.getByLabelText("Credit, line 2")).toHaveValue("2000");
    expect(screen.getByText("Balanced.")).toBeInTheDocument();
    expect(requests.filter((request) => request.url.endsWith("/messages"))).toHaveLength(1);
  });

  it("asks nothing for a description shorter than three characters", async () => {
    const user = userEvent.setup();
    const requests = mockSuggestionReply([{ type: "done", end: "answered" }]);

    renderSuggestingForm();

    await user.type(screen.getByLabelText("Description"), "Re");
    await finishDebounceDelay();

    expect(requests).toEqual([]);
  });

  it("asks nothing when suggestions are off, as on an AI draft", async () => {
    const user = userEvent.setup();
    const requests = mockSuggestionReply([{ type: "done", end: "answered" }]);

    renderSuggestingForm(false);

    await user.type(screen.getByLabelText("Description"), "Office rent for December");
    await finishDebounceDelay();

    expect(requests).toEqual([]);
  });

  it("shows nothing when the AI fails, and the form keeps working", async () => {
    const user = userEvent.setup();

    mockSuggestionReply([{ type: "error", message: "The AI is unavailable.", correlationId: "corr-42" }]);
    renderSuggestingForm();

    await user.type(screen.getByLabelText("Description"), "Office rent for December");
    await screen.findByText("Finding your usual accounts…", {}, SUGGESTION_TIMEOUT);
    await finishDebounceDelay();

    expect(screen.queryByText("Finding your usual accounts…")).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Suggested accounts" })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Account, line 1"), "acc-6000");

    expect(screen.getByLabelText("Account, line 1")).toHaveValue("acc-6000");
  });

  it("shows the stored rate for a foreign currency, read-only, with the total in SEK", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      {
        method: "GET",
        path: "/api/exchange-rates/latest",
        body: { currency: "EUR", baseCurrency: "SEK", rate: "11.50000000", effectiveDate: "2020-01-01" },
      },
    ]);

    renderSuggestingForm(false);

    await user.selectOptions(screen.getByLabelText("Currency"), "EUR");

    expect(await screen.findByText("1 EUR = 11.5 SEK")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Exchange rate/)).not.toBeInTheDocument();
    expect(requests.at(-1)?.url).toContain("currency=EUR");

    await user.type(screen.getByLabelText("Debit, line 1"), "800");

    expect(screen.getByText(/€800\.00 ≈ SEK\s9,200\.00/)).toBeInTheDocument();
  });

  it("says so when there is no stored rate for the currency on the entry's date", async () => {
    const user = userEvent.setup();

    mockFetch([
      {
        method: "GET",
        path: "/api/exchange-rates/latest",
        status: 422,
        body: { title: "Unprocessable", status: 422, detail: "No EUR exchange rate on or before 2019-06-01" },
      },
    ]);

    renderSuggestingForm(false);

    await user.selectOptions(screen.getByLabelText("Currency"), "EUR");

    expect(await screen.findByText(/No EUR exchange rate on or before 2019-06-01/)).toBeInTheDocument();
  });
});

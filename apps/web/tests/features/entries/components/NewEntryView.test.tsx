import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { NewEntryView } from "@/features/entries/index.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";
import { testAccounts } from "../../../fixtures.ts";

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
      exchangeRate: "1",
      lines: [
        { accountId: "acc-6000", side: "debit", amount: "1200" },
        { accountId: "acc-1010", side: "credit", amount: "1200" },
      ],
    });

    expect(screen.getByLabelText("Description")).toHaveValue("");
    expect(screen.getByText(/Enter the amounts/)).toBeInTheDocument();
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

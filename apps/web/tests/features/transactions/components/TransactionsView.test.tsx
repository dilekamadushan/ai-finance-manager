import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TransactionsView } from "@/features/transactions/index.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import type { MockRoute } from "../../../helpers/types.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";
import { testAccounts } from "../../../fixtures.ts";

const rent = buildEntry();
const draft = buildEntry({ id: "entry-2", number: "JE-1002", description: "Ad campaign", status: "draft" });

const buildPage = (items: ReturnType<typeof buildEntry>[]) => ({ items, total: items.length, page: 1, pageSize: 10 });

describe("TransactionsView", () => {
  it("lists entries from the API with account names and status", async () => {
    mockFetch([
      { method: "GET", path: "/api/entries", body: buildPage([draft, rent]) },
      { method: "GET", path: "/api/accounts", body: testAccounts },
    ]);

    renderWithProviders(<TransactionsView />, { route: "/transactions" });

    const row = (await screen.findByText("Office rent, November")).closest("tr")!;

    expect(within(row).getByText("JE-1001")).toBeInTheDocument();
    expect(within(row).getByText("Dr 6000 Rent · Cr 1010 Checking")).toBeInTheDocument();
    expect(within(row).getByText("Posted")).toBeInTheDocument();
    expect(screen.getByText("1–2 of 2 entries")).toBeInTheDocument();
  });

  it("sends the status filter to the API and keeps it in the URL", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: "/api/entries", body: buildPage([draft, rent]) },
      { method: "GET", path: "/api/accounts", body: testAccounts },
    ]);

    renderWithProviders(<TransactionsView />, { route: "/transactions" });

    await user.click(await screen.findByRole("button", { name: "Drafts" }));

    expect(screen.getByTestId("location")).toHaveTextContent("status=draft");
    expect(requests.at(-1)?.url).toContain("status=draft");
  });

  it("shows an empty state that clears the filters", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: "/api/entries", body: buildPage([]) },
      { method: "GET", path: "/api/accounts", body: testAccounts },
    ]);

    renderWithProviders(<TransactionsView />, { route: "/transactions?status=draft&search=xyz" });

    await user.click(await screen.findByRole("button", { name: "Clear filters" }));

    expect(screen.getByTestId("location")).toHaveTextContent(/^\/transactions$/);
  });

  it("shows the error with its correlation id and loads again on retry", async () => {
    const user = userEvent.setup();
    const failure = { title: "Something went wrong", status: 500, detail: "Database down", correlationId: "abc-1" };
    const routes: MockRoute[] = [
      { method: "GET", path: "/api/entries", status: 500, body: failure },
      { method: "GET", path: "/api/accounts", body: testAccounts },
    ];

    mockFetch(routes);
    renderWithProviders(<TransactionsView />, { route: "/transactions" });

    expect(await screen.findByText("Couldn't load transactions")).toBeInTheDocument();
    expect(screen.getByText("Database down (reference abc-1)")).toBeInTheDocument();

    routes.push({ method: "GET", path: "/api/entries", status: 200, body: buildPage([rent]) });
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Office rent, November")).toBeInTheDocument();
  });

  it("opens the selected entry in the detail panel", async () => {
    const user = userEvent.setup();

    mockFetch([
      { method: "GET", path: "/api/entries", body: buildPage([rent]) },
      { method: "GET", path: "/api/entries/entry-1", body: rent },
      { method: "GET", path: "/api/accounts", body: testAccounts },
    ]);

    renderWithProviders(<TransactionsView />, { route: "/transactions" });

    await user.click(await screen.findByRole("button", { name: /Office rent, November/ }));

    const panel = await screen.findByRole("complementary", { name: "Entry details" });

    expect(within(panel).getByText("6000 · Rent")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("selected=entry-1");
  });
});

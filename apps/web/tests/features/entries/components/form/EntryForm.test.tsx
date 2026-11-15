import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { EntryForm } from "@/features/entries/components/form/EntryForm.tsx";
import { createEmptyEntryValues } from "@/features/entries/utils/createEmptyEntryValues.ts";
import { testAccounts } from "../../../../fixtures.ts";

const renderEntryForm = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <EntryForm initialValues={createEmptyEntryValues()} accounts={testAccounts} suggestedByAi={false} />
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

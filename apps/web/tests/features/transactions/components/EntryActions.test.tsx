import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EntryActions } from "@/features/transactions/components/EntryActions.tsx";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

describe("EntryActions", () => {
  it("posts a draft with an Idempotency-Key", async () => {
    const user = userEvent.setup();
    const draft = buildEntry({ status: "draft", postedAt: null });
    const requests = mockFetch([{ method: "POST", path: "/api/entries/entry-1/post", body: buildEntry() }]);

    renderWithProviders(<EntryActions entry={draft} onSelect={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Post entry" }));

    expect(await screen.findByText("Posted JE-1001")).toBeInTheDocument();
    expect(requests[0]?.headers.get("Idempotency-Key")).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("asks before reversing, then opens the reversal", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const reversal = buildEntry({ id: "entry-9", number: "JE-1009", reversesId: "entry-1" });

    mockFetch([{ method: "POST", path: "/api/entries/entry-1/reverse", status: 201, body: reversal }]);
    renderWithProviders(<EntryActions entry={buildEntry()} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Reverse entry" }));
    await user.click(screen.getByRole("button", { name: "Reverse" }));

    expect(await screen.findByText("Reversed with JE-1009")).toBeInTheDocument();
    expect(onSelect).toHaveBeenCalledWith("entry-9");
  });

  it("shows the API's message when the reversal is refused", async () => {
    const user = userEvent.setup();
    const conflict = { title: "Conflict", status: 409, detail: "This entry has already been reversed" };

    mockFetch([{ method: "POST", path: "/api/entries/entry-1/reverse", status: 409, body: conflict }]);
    renderWithProviders(<EntryActions entry={buildEntry()} onSelect={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Reverse entry" }));
    await user.click(screen.getByRole("button", { name: "Reverse" }));

    expect(await screen.findByText("This entry has already been reversed")).toBeInTheDocument();
  });

  it("offers nothing for an entry that is already reversed", () => {
    renderWithProviders(<EntryActions entry={buildEntry({ reversedById: "entry-9" })} onSelect={vi.fn()} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

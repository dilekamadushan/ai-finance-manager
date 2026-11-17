import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MessageFeedback } from "@/features/agent-chat/components/MessageFeedback.tsx";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

const FEEDBACK_PATH = "/agent/conversations/c-1/messages/reply-1/feedback";

const mockFeedbackRoute = (status = 200) =>
  mockFetch([
    {
      method: "PUT",
      path: FEEDBACK_PATH,
      status,
      body: status === 200 ? { messageId: "reply-1", rating: "down", comment: null } : { title: "Failed", status },
    },
  ]);

const renderFeedback = (savedRating: "up" | "down" | null = null) =>
  renderWithProviders(<MessageFeedback conversationId="c-1" messageId="reply-1" savedRating={savedRating} />);

describe("MessageFeedback", () => {
  it("saves a 👍 at once and thanks the user", async () => {
    const user = userEvent.setup();
    const requests = mockFeedbackRoute();

    renderFeedback();
    await user.click(screen.getByRole("button", { name: "Helpful" }));

    expect(await screen.findByText("Thanks for the feedback.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Helpful" })).toHaveAttribute("aria-pressed", "true");
    expect(requests.map((request) => request.body)).toEqual([{ rating: "up", comment: null }]);
  });

  it("saves a 👎 at once, then saves what was wrong when the user writes it", async () => {
    const user = userEvent.setup();
    const requests = mockFeedbackRoute();

    renderFeedback();
    await user.click(screen.getByRole("button", { name: "Not helpful" }));
    await user.type(await screen.findByLabelText("What was wrong? (optional)"), "Wrong month");
    await user.click(screen.getByRole("button", { name: "Send feedback" }));

    expect(await screen.findByText("Thanks for the feedback.")).toBeInTheDocument();
    expect(screen.queryByLabelText("What was wrong? (optional)")).not.toBeInTheDocument();

    expect(requests.map((request) => request.body)).toEqual([
      { rating: "down", comment: null },
      { rating: "down", comment: "Wrong month" },
    ]);
  });

  it("lets the user skip saying what was wrong; the 👎 is already saved", async () => {
    const user = userEvent.setup();
    const requests = mockFeedbackRoute();

    renderFeedback();
    await user.click(screen.getByRole("button", { name: "Not helpful" }));
    await user.click(await screen.findByRole("button", { name: "Skip" }));

    expect(screen.getByText("Thanks for the feedback.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "true");
    expect(requests).toHaveLength(1);
  });

  it("shows the rating saved earlier, and changing it replaces it", async () => {
    const user = userEvent.setup();
    const requests = mockFeedbackRoute();

    renderFeedback("down");

    expect(screen.getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Helpful" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Helpful" })).toHaveAttribute("aria-pressed", "true")
    );

    expect(screen.getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "false");
    expect(requests.map((request) => request.body)).toEqual([{ rating: "up", comment: null }]);
  });

  it("says so when the rating couldn't be saved, and keeps the buttons as they were", async () => {
    const user = userEvent.setup();

    mockFeedbackRoute(503);
    renderFeedback();
    await user.click(screen.getByRole("button", { name: "Helpful" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Helpful" })).toHaveAttribute("aria-pressed", "false");
  });
});

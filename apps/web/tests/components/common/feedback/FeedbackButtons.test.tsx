import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FeedbackButtons } from "@/components/common/feedback/FeedbackButtons.tsx";

const renderButtons = (props: Partial<Parameters<typeof FeedbackButtons>[0]> = {}) => {
  const onRate = vi.fn();

  render(
    <FeedbackButtons rating={null} isSaving={false} isThanked={false} errorMessage={null} onRate={onRate} {...props} />
  );

  return onRate;
};

describe("FeedbackButtons", () => {
  it("hands the rating clicked to its owner, which decides where it is saved", async () => {
    const user = userEvent.setup();
    const onRate = renderButtons();

    await user.click(screen.getByRole("button", { name: "Not helpful" }));

    expect(onRate).toHaveBeenCalledWith("down");
  });

  it("shows the chosen rating as pressed, and the thanks", () => {
    renderButtons({ rating: "up", isThanked: true });

    expect(screen.getByRole("button", { name: "Helpful" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Thanks for the feedback.")).toBeInTheDocument();
  });

  it("can't be clicked again while a rating is saving, and shows why saving failed", () => {
    renderButtons({ isSaving: true, errorMessage: "AI unavailable" });

    expect(screen.getByRole("button", { name: "Helpful" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("AI unavailable");
  });
});

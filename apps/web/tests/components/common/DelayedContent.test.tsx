import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";

beforeEach(() => vi.useFakeTimers());

afterEach(() => vi.useRealTimers());

describe("DelayedContent", () => {
  it("shows nothing for a fast load and the skeleton once the delay has passed", () => {
    render(
      <DelayedContent delayMs={200}>
        <SkeletonLayout label="Loading transactions" rows={[["h-4 w-14", "h-4 flex-1"]]} />
      </DelayedContent>
    );

    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(200));

    expect(screen.getByRole("status", { name: "Loading transactions" })).toHaveAttribute("aria-busy", "true");
  });

  it("shows the fallback until the delay has passed", () => {
    render(
      <DelayedContent delayMs={200} fallback={<p>Previous page</p>}>
        <p>Skeleton</p>
      </DelayedContent>
    );

    expect(screen.getByText("Previous page")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(200));

    expect(screen.getByText("Skeleton")).toBeInTheDocument();
    expect(screen.queryByText("Previous page")).not.toBeInTheDocument();
  });
});

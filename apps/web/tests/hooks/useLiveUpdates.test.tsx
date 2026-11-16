import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EventStreamListener } from "@/api/http/types.ts";
import { createQueryClient } from "@/app/createQueryClient.ts";
import { useLiveUpdates } from "@/hooks/useLiveUpdates.ts";
import { createQueryWrapper } from "../helpers/createQueryWrapper.tsx";

const DASHBOARD_KEY = ["dashboard"];
const QUERY_KEYS = [DASHBOARD_KEY];
const RECONNECT_MS = 5000;

/** A stream that stays open until the hook aborts it; the test sends notices through `listeners`. */
const createOpenStream = () => {
  const listeners: EventStreamListener[] = [];
  const streamChanges = vi.fn(
    (listener: EventStreamListener) =>
      new Promise<void>((resolve) => {
        listeners.push(listener);
        listener.abortSignal.addEventListener("abort", () => resolve());
      })
  );

  return { listeners, streamChanges };
};

const renderLiveUpdates = (streamChanges: (listener: EventStreamListener) => Promise<void>) => {
  const queryClient = createQueryClient();

  queryClient.setQueryData([...DASHBOARD_KEY, "summary"], { cash: "100" });
  queryClient.setQueryData(["accounts"], []);

  const view = renderHook(() => useLiveUpdates({ streamChanges, queryKeys: QUERY_KEYS }), {
    wrapper: createQueryWrapper(queryClient),
  });

  return { queryClient, view };
};

beforeEach(() => vi.useFakeTimers());

afterEach(() => vi.useRealTimers());

describe("useLiveUpdates", () => {
  it("marks only the given queries stale on each notice", () => {
    const { listeners, streamChanges } = createOpenStream();
    const { queryClient } = renderLiveUpdates(streamChanges);

    listeners[0]!.onEvent({ type: "ledger.changed" });

    expect(queryClient.getQueryState([...DASHBOARD_KEY, "summary"])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["accounts"])?.isInvalidated).toBe(false);
  });

  it("opens the stream again after it fails, and refreshes once for what it missed", async () => {
    const streamChanges = vi
      .fn()
      .mockRejectedValueOnce(new Error("Can't reach the server"))
      .mockReturnValue(new Promise(() => {}));
    const { queryClient } = renderLiveUpdates(streamChanges);

    await vi.advanceTimersByTimeAsync(RECONNECT_MS);

    expect(streamChanges).toHaveBeenCalledTimes(2);
    expect(queryClient.getQueryState([...DASHBOARD_KEY, "summary"])?.isInvalidated).toBe(true);
  });

  it("closes the stream when the screen goes away", () => {
    const { listeners, streamChanges } = createOpenStream();
    const { view } = renderLiveUpdates(streamChanges);

    view.unmount();

    expect(listeners[0]!.abortSignal.aborted).toBe(true);
  });
});

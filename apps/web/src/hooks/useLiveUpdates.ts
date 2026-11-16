import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LIVE_UPDATES_RECONNECT_MS } from "./constants.ts";
import type { FollowStreamOptions, LiveUpdatesOptions } from "./types.ts";

const resolveAfterReconnectDelay = (abortSignal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, LIVE_UPDATES_RECONNECT_MS);

    abortSignal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });

/** Keeps a stream open until aborted, opening it again after it drops or fails. */
const streamUntilAborted = async ({ streamChanges, onChange, abortSignal }: FollowStreamOptions) => {
  while (!abortSignal.aborted) {
    try {
      await streamChanges({ onEvent: onChange, abortSignal });
    } catch {
      // A dropped or refused stream is opened again below; without it the page still works, just not live.
    }

    await resolveAfterReconnectDelay(abortSignal);

    // Notices sent while the stream was closed were missed, so refresh once before listening again.
    if (!abortSignal.aborted) onChange();
  }
};

/** While mounted, keeps a change stream open; each notice (and each reconnect) marks `queryKeys` stale. */
export const useLiveUpdates = ({ streamChanges, queryKeys }: LiveUpdatesOptions) => {
  const queryClient = useQueryClient();

  // Syncs with the server's event stream, an outside system; closing it on unmount.
  useEffect(() => {
    const abortController = new AbortController();

    void streamUntilAborted({
      streamChanges,
      abortSignal: abortController.signal,
      onChange: () => queryKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
    });

    return () => abortController.abort();
  }, [streamChanges, queryKeys, queryClient]);
};

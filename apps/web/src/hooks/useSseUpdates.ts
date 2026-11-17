import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SSE_RECONNECT_MS } from "./constants.ts";
import type { SseFollowOptions, SseUpdatesOptions } from "./types.ts";

const resolveAfterReconnectDelay = (abortSignal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, SSE_RECONNECT_MS);

    abortSignal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });

/** Keeps a stream open until aborted, opening it again after it drops or fails. */
const streamSseUntilAborted = async ({ openSse, onChange, abortSignal }: SseFollowOptions) => {
  while (!abortSignal.aborted) {
    try {
      await openSse({ onEvent: onChange, abortSignal });
    } catch {
      // A dropped or refused stream is opened again below; without it the page still works, just not live.
    }

    await resolveAfterReconnectDelay(abortSignal);

    // Notices sent while the stream was closed were missed, so refresh once before listening again.
    if (!abortSignal.aborted) onChange();
  }
};

/** While mounted, keeps a change stream open; each notice (and each reconnect) marks `queryKeys` stale. */
export const useSseUpdates = ({ openSse, queryKeys }: SseUpdatesOptions) => {
  const queryClient = useQueryClient();

  // Syncs with the server's event stream, an outside system; closing it on unmount.
  useEffect(() => {
    const abortController = new AbortController();

    void streamSseUntilAborted({
      openSse,
      abortSignal: abortController.signal,
      onChange: () => queryKeys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey })),
    });

    return () => abortController.abort();
  }, [openSse, queryKeys, queryClient]);
};

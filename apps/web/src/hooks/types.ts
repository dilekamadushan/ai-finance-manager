import type { QueryKey } from "@tanstack/react-query";
import type { SseListener } from "@/api/http/types.ts";

/** `openSse` opens one stream and resolves when it closes; `queryKeys` must be a stable (module) constant. */
export type SseUpdatesOptions = {
  openSse: (listener: SseListener) => Promise<void>;
  queryKeys: readonly QueryKey[];
};

export type SseFollowOptions = {
  openSse: SseUpdatesOptions["openSse"];
  onChange: () => void;
  abortSignal: AbortSignal;
};

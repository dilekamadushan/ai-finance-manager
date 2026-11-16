import type { QueryKey } from "@tanstack/react-query";
import type { EventStreamListener } from "@/api/http/types.ts";

/** `streamChanges` opens one stream and resolves when it closes; `queryKeys` must be a stable (module) constant. */
export type LiveUpdatesOptions = {
  streamChanges: (listener: EventStreamListener) => Promise<void>;
  queryKeys: readonly QueryKey[];
};

export type FollowStreamOptions = {
  streamChanges: LiveUpdatesOptions["streamChanges"];
  onChange: () => void;
  abortSignal: AbortSignal;
};

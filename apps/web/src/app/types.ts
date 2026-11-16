import type { QueryKey } from "@tanstack/react-query";

declare module "@tanstack/react-query" {
  interface Register {
    /** A mutation lists the queries its success makes stale; app/queryClient.ts invalidates them. */
    mutationMeta: { invalidates?: readonly QueryKey[] };
  }
}

declare global {
  interface ImportMetaEnv {
    /** Milliseconds the transactions list waits before fetching, for demos (see api/entries/constants.ts). */
    readonly VITE_DEMO_LIST_DELAY_MS?: string;
  }
}

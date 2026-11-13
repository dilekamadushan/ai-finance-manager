import { mergeClassNames } from "@/lib/mergeClassNames.ts";

/** One grey placeholder shape; pulses only when the user hasn't asked for reduced motion. */
export const Skeleton = ({ className }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={mergeClassNames("motion-safe:animate-pulse rounded-md bg-surface-muted", className)}
  />
);

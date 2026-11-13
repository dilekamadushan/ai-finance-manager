import { useEffect, useState } from "react";
import { SKELETON_DELAY_MS } from "./constants.ts";
import type { DelayedContentProps } from "./types.ts";

/** Renders its children only after a short delay; used for loading states. */
export const DelayedContent = ({ children, delayMs = SKELETON_DELAY_MS, fallback = null }: DelayedContentProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs]);

  return visible ? children : fallback;
};

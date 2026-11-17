import { Sparkles } from "lucide-react";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AiIconProps } from "./types.ts";

/** The mark for everything the AI does; it takes the text colour around it and pulses while the AI works. */
export const AiIcon = ({ className, isWorking = false }: AiIconProps) => (
  <Sparkles
    aria-hidden="true"
    className={mergeClassNames("size-4 shrink-0", isWorking && "animate-pulse", className)}
  />
);

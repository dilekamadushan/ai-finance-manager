import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { SEVERITY_STYLES } from "../constants.ts";
import type { SeverityBadgeProps } from "../types.ts";

export const SeverityBadge = ({ severity }: SeverityBadgeProps) => (
  <span
    className={mergeClassNames(
      "rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap",
      SEVERITY_STYLES[severity].className
    )}
  >
    {SEVERITY_STYLES[severity].label}
  </span>
);

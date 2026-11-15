import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { QuickRangesProps } from "../../types.ts";
import { buildQuickRanges } from "../../utils/buildQuickRanges.ts";

export const QuickRanges = ({ from, to, onSelect }: QuickRangesProps) => (
  <div role="group" aria-label="Quick ranges" className="flex flex-wrap gap-2">
    {buildQuickRanges(new Date()).map((range) => {
      const isActive = range.from === from && range.to === to;

      return (
        <button
          key={range.label}
          type="button"
          aria-pressed={isActive}
          onClick={() => onSelect(range)}
          className={mergeClassNames(
            "min-h-9 cursor-pointer rounded-full border px-3 text-sm font-medium",
            isActive
              ? "border-primary bg-primary text-primary-fg"
              : "border-border-strong bg-surface hover:bg-surface-muted"
          )}
        >
          {range.label}
        </button>
      );
    })}
  </div>
);

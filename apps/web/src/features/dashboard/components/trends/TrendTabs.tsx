import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { TREND_TABS } from "../../constants.ts";
import type { TrendTabsProps } from "../../types.ts";

export const TrendTabs = ({ activeTab, onSelect }: TrendTabsProps) => (
  <div role="group" aria-label="Choose a trend" className="flex flex-wrap gap-1 rounded-xl bg-surface-muted p-1">
    {TREND_TABS.map((tab) => (
      <button
        key={tab.id}
        type="button"
        aria-pressed={activeTab === tab.id}
        onClick={() => onSelect(tab.id)}
        className={mergeClassNames(
          "min-h-10 cursor-pointer rounded-lg px-3.5 text-sm",
          activeTab === tab.id ? "bg-primary font-semibold text-primary-fg" : "font-medium text-text hover:bg-surface"
        )}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

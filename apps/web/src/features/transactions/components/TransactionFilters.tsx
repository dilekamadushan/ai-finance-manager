import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { useDebouncedValue } from "@/hooks/useDebouncedValue.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { SEARCH_DEBOUNCE_MS, STATUS_FILTERS } from "../constants.ts";
import type { TransactionFiltersProps } from "../types.ts";

export const TransactionFilters = ({ params, onChange }: TransactionFiltersProps) => {
  const [search, setSearch] = useState(params.search);
  const [urlSearch, setUrlSearch] = useState(params.search);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  // The URL changed from outside the box (e.g. "Clear filters"): show its value. Adjusting state during render.
  if (params.search !== urlSearch) {
    setUrlSearch(params.search);

    if (params.search !== debouncedSearch) setSearch(params.search);
  }

  // Write to the URL only once the debounce has caught up with the box, so a stale value never comes back.
  useEffect(() => {
    if (debouncedSearch === search && debouncedSearch !== params.search) onChange("search", debouncedSearch);
  }, [debouncedSearch, search, params.search, onChange]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="relative min-w-64 flex-[3_1_280px]">
        <span className="sr-only">Search transactions</span>
        <Search aria-hidden="true" className="absolute top-3.5 left-3 size-4 text-text-muted" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search description, entry number, amount…"
          className={mergeClassNames(fieldClassName, "pl-9")}
        />
      </label>
      <div
        role="group"
        aria-label="Status"
        className="flex overflow-hidden rounded-lg border border-border-strong bg-surface"
      >
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={params.status === filter.value}
            onClick={() => onChange("status", filter.value === "all" ? "" : filter.value)}
            className={mergeClassNames(
              "min-h-11 cursor-pointer px-4 text-sm font-medium",
              params.status === filter.value ? "bg-primary text-primary-fg" : "text-text hover:bg-surface-muted"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
};

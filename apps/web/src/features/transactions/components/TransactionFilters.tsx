import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { TransactionListParams } from "@/api/transactions/types.ts";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { useDebouncedValue } from "@/hooks/useDebouncedValue.ts";
import { cn } from "@/lib/cn.ts";
import { SEARCH_DEBOUNCE_MS, STATUS_FILTERS } from "../constants.ts";

type TransactionFiltersProps = {
  params: TransactionListParams;
  onChange: (key: "search" | "status", value: string) => void;
};

export const TransactionFilters = ({ params, onChange }: TransactionFiltersProps) => {
  const [search, setSearch] = useState(params.search);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  useEffect(() => {
    if (debouncedSearch !== params.search) onChange("search", debouncedSearch);
  }, [debouncedSearch, params.search, onChange]);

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
          className={cn(fieldClassName, "pl-9")}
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
            className={cn(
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

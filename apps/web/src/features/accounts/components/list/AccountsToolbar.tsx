import { Search } from "lucide-react";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AccountsToolbarProps } from "../../types.ts";

export const AccountsToolbar = ({
  search,
  showArchived,
  onSearchChange,
  onShowArchivedChange,
}: AccountsToolbarProps) => (
  <div className="flex flex-wrap items-center gap-4">
    <label className="relative min-w-0 flex-[1_1_280px]">
      <span className="sr-only">Search accounts</span>
      <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" />
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by code or name"
        className={mergeClassNames(fieldClassName, "pl-9")}
      />
    </label>
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={showArchived}
        onChange={(event) => onShowArchivedChange(event.target.checked)}
        className="size-4 accent-primary"
      />
      Show archived
    </label>
  </div>
);

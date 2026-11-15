import type { EntryFormHeadingProps } from "../../types.ts";

export const EntryFormHeading = ({ suggestedByAi }: EntryFormHeadingProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <h2 className="text-base font-semibold">Journal entry</h2>
    {suggestedByAi ? (
      <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-text">
        Draft · suggested by AI
      </span>
    ) : null}
  </div>
);

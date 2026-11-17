import { AiIcon } from "@/components/common/AiIcon.tsx";
import type { EntryFormHeadingProps } from "../../types.ts";

export const EntryFormHeading = ({ suggestedByAi }: EntryFormHeadingProps) => (
  <div className="flex flex-wrap items-center gap-3">
    <h2 className="text-base font-semibold">Journal entry</h2>
    {suggestedByAi ? (
      <span className="flex items-center gap-1.5 rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-text">
        <AiIcon className="size-3.5" />
        Draft · suggested by AI
      </span>
    ) : null}
  </div>
);

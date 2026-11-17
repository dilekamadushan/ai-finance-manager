import { Link } from "react-router";
import { AiIcon } from "@/components/common/AiIcon.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { EntryMode } from "../types.ts";

const MODES: { value: EntryMode; label: string; to: string }[] = [
  { value: "ai", label: "Describe with AI", to: "?mode=ai" },
  { value: "manual", label: "Fill in manually", to: "?mode=manual" },
];

export const EntryModeSwitch = ({ mode }: { mode: EntryMode }) => (
  <nav aria-label="Entry mode" className="flex overflow-hidden rounded-lg border border-border-strong bg-surface">
    {MODES.map((option) => (
      <Link
        key={option.value}
        to={option.to}
        replace
        aria-current={mode === option.value ? "page" : undefined}
        className={mergeClassNames(
          "flex min-h-11 items-center gap-2 px-4 text-sm font-medium",
          mode === option.value ? "bg-primary text-primary-fg" : "text-text hover:bg-surface-muted"
        )}
      >
        {option.value === "ai" ? <AiIcon /> : null}
        {option.label}
      </Link>
    ))}
  </nav>
);

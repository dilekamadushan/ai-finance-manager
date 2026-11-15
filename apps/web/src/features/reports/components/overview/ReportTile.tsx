import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { ReportTileProps } from "../../types.ts";

/**
 * One report on the overview: its key figure and what it means. The whole tile opens the report: the title's link
 * stretches over the card, and controls inside a tile sit above it.
 */
export const ReportTile = ({ title, to, caption, children }: ReportTileProps) => (
  <section
    aria-label={title}
    className="group relative flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 transition hover:border-border-strong hover:bg-surface-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary"
  >
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold">
        <Link
          to={to}
          aria-label={`Open ${title.toLowerCase()}`}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {title}
        </Link>
      </h2>
      <ChevronRight
        aria-hidden="true"
        className="size-5 text-text-muted transition group-hover:translate-x-0.5 group-hover:text-text"
      />
    </div>
    <p className="text-sm text-text-muted">{caption}</p>
    <div className="flex flex-col gap-1">{children}</div>
  </section>
);

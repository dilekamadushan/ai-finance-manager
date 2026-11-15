import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import type { BreadcrumbsProps } from "./types.ts";

/** Where this page sits; every crumb but the last links back. */
export const Breadcrumbs = ({ crumbs }: BreadcrumbsProps) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-text-muted">
      {crumbs.map((crumb, index) => (
        <li key={crumb.label} className="flex items-center gap-1.5">
          {index > 0 ? <ChevronRight aria-hidden="true" className="size-4" /> : null}
          {crumb.to ? (
            <Link to={crumb.to} className="hover:text-text hover:underline hover:underline-offset-2">
              {crumb.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-text">
              {crumb.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

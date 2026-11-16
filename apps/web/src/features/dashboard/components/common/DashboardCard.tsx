import { useId } from "react";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { DashboardCardProps } from "../../types.ts";

export const DashboardCard = ({ title, aside, className, children }: DashboardCardProps) => {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={mergeClassNames(
        "flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-5",
        className
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="font-display text-lg font-semibold">
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  );
};

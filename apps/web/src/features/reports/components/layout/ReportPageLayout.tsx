import { Breadcrumbs } from "@/components/common/Breadcrumbs.tsx";
import type { ReportPageLayoutProps } from "../../types.ts";

/** A report page: breadcrumb and title, filters on the right, the report, and a side panel. */
export const ReportPageLayout = ({ title, crumbs, filters, toolbar, aside, children }: ReportPageLayoutProps) => (
  <div className="flex flex-col gap-5">
    <Breadcrumbs crumbs={crumbs} />
    <header className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {filters ? <div className="flex flex-wrap items-end gap-3">{filters}</div> : null}
    </header>
    {toolbar}
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-[2_1_0%]">{children}</div>
      {aside ? <aside className="flex min-w-0 flex-col gap-4 lg:w-80 lg:shrink-0">{aside}</aside> : null}
    </div>
  </div>
);

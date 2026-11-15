import type { ReportPanelProps } from "../../types.ts";

/** The report's own card: its title and period, then the figures. */
export const ReportPanel = ({ title, subtitle, children }: ReportPanelProps) => (
  <section aria-label={title} className="flex flex-col rounded-2xl border border-border bg-surface">
    <div className="border-b border-border px-5 py-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {subtitle ? <p className="text-sm text-text-muted">{subtitle}</p> : null}
    </div>
    <div className="overflow-x-auto p-5 text-sm">{children}</div>
  </section>
);

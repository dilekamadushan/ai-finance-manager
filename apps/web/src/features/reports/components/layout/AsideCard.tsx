import type { AsideCardProps } from "../../types.ts";

export const AsideCard = ({ title, icon, children }: AsideCardProps) => (
  <section aria-label={title} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 text-sm">
    <h2 className="flex items-center gap-2 text-base font-semibold">
      {icon}
      {title}
    </h2>
    {children}
  </section>
);

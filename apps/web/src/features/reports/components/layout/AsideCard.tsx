import type { AsideCardProps } from "../../types.ts";

export const AsideCard = ({ title, children }: AsideCardProps) => (
  <section aria-label={title} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 text-sm">
    <h2 className="text-base font-semibold">{title}</h2>
    {children}
  </section>
);

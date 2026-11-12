import type { ReactNode } from "react";

type PageHeaderProps = { title: string; description?: string; actions?: ReactNode };

export const PageHeader = ({ title, description, actions }: PageHeaderProps) => (
  <header className="flex flex-wrap items-center justify-between gap-4">
    <div className="flex flex-col gap-1">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      {description ? <p className="text-sm text-text-muted">{description}</p> : null}
    </div>
    {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
  </header>
);

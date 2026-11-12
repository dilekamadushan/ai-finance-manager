import type { ReactNode } from "react";

type EmptyStateProps = { title: string; description: string; actions?: ReactNode };

export const EmptyState = ({ title, description, actions }: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
    <h2 className="font-display text-lg font-bold">{title}</h2>
    <p className="max-w-md text-sm text-text-muted">{description}</p>
    {actions ? <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div> : null}
  </div>
);

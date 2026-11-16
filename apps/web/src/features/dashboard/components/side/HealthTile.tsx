import type { HealthTileProps } from "../../types.ts";

export const HealthTile = ({ label, value, note }: HealthTileProps) => (
  <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-surface-muted p-3">
    <span className="text-xs text-text-muted">{label}</span>
    <span className="font-display text-lg font-semibold tabular-nums">{value}</span>
    <span className="text-xs text-text-muted">{note}</span>
  </div>
);

import { ANOMALY_STATUS_FILTERS } from "@spiich/shared";
import { Button } from "@/components/primitives/Button.tsx";
import { STATUS_FILTER_LABELS } from "../constants.ts";
import type { StatusFilterProps } from "../types.ts";

export const StatusFilter = ({ status, onChange }: StatusFilterProps) => (
  <div role="group" aria-label="Show alerts" className="flex gap-1">
    {ANOMALY_STATUS_FILTERS.map((statusFilter) => (
      <Button
        key={statusFilter}
        size="sm"
        variant={statusFilter === status ? "primary" : "ghost"}
        aria-pressed={statusFilter === status}
        onClick={() => onChange(statusFilter)}
      >
        {STATUS_FILTER_LABELS[statusFilter]}
      </Button>
    ))}
  </div>
);

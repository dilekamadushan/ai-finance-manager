import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/primitives/Button.tsx";
import type { ErrorStateProps } from "./types.ts";

export const ErrorState = ({ title, description, onRetry }: ErrorStateProps) => (
  <div role="alert" className="flex flex-col items-center gap-3 px-6 py-16 text-center">
    <AlertTriangle aria-hidden="true" className="size-6 text-danger" />
    <h2 className="font-display text-lg font-bold">{title}</h2>
    <p className="max-w-md text-sm text-text-muted">{description}</p>
    {onRetry ? (
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    ) : null}
  </div>
);

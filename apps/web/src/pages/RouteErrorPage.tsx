import { Link, useRouteError } from "react-router";
import { ApiError } from "@/api/http/ApiError.ts";
import { Button } from "@/components/primitives/Button.tsx";

export const RouteErrorPage = () => {
  const error = useRouteError();

  const correlationId = error instanceof ApiError ? error.correlationId : null;

  return (
    <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-text-muted">
        The page couldn't be shown. Your data is safe. Try again, or go back to the dashboard.
      </p>
      {correlationId ? <p className="text-xs text-text-muted">Correlation ID: {correlationId}</p> : null}
      <div className="flex gap-3">
        <Button onClick={() => window.location.reload()}>Try again</Button>
        <Button variant="secondary" asChild>
          <Link to="/">Go to dashboard</Link>
        </Button>
      </div>
    </div>
  );
};

import { Link } from "react-router";
import { EmptyState } from "@/components/common/EmptyState.tsx";
import { Button } from "@/components/primitives/Button.tsx";

export const NotFoundPage = () => (
  <EmptyState
    title="Page not found"
    description="The page you're looking for doesn't exist or has moved."
    actions={
      <Button asChild>
        <Link to="/">Go to dashboard</Link>
      </Button>
    }
  />
);

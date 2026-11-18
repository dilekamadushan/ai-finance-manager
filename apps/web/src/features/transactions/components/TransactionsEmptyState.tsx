import { Link } from "react-router";
import { EmptyState } from "@/components/common/EmptyState.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import type { TransactionsEmptyStateProps } from "../types.ts";

export const TransactionsEmptyState = ({ hasFilters, onClearFilters }: TransactionsEmptyStateProps) => {
  if (hasFilters) {
    return (
      <EmptyState
        title="No transactions match"
        description="Try a different search or status."
        actions={
          <Button variant="secondary" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      title="No transactions yet"
      description="Describe one in plain English, or fill in the form yourself."
      actions={
        <Button asChild>
          <Link to="/entries/new">New entry</Link>
        </Button>
      }
    />
  );
};

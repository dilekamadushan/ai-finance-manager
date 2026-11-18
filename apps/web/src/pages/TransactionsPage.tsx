import { Link } from "react-router";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { TransactionsView } from "@/features/transactions/index.ts";

export const TransactionsPage = () => (
  <>
    <PageHeader
      title="Transactions"
      actions={
        <Button asChild>
          <Link to="/entries/new">New entry</Link>
        </Button>
      }
    />
    <TransactionsView />
  </>
);

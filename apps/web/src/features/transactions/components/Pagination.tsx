import { Button } from "@/components/ui/Button.tsx";

type PaginationProps = { page: number; pageSize: number; total: number; onPageChange: (page: number) => void };

export const Pagination = ({ page, pageSize, total, onPageChange }: PaginationProps) => {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-text-muted"
    >
      <span>
        {first}–{last} of {total} entries
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" disabled={last >= total} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  );
};

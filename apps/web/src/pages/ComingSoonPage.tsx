import { PageHeader } from "@/components/common/PageHeader.tsx";

export const ComingSoonPage = ({ title }: { title: string }) => (
  <>
    <PageHeader title={title} />
    <p className="rounded-2xl border border-border bg-surface p-8 text-text-muted">
      This screen is designed but not built yet.
    </p>
  </>
);

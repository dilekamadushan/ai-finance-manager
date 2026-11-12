import { cn } from "@/lib/cn.ts";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-surface-muted", className)} />
);

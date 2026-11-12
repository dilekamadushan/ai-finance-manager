import { Skeleton } from "@/components/ui/Skeleton.tsx";
import { PAGE_SIZE } from "../constants.ts";

export const TransactionsTableSkeleton = () => (
  <div className="flex flex-col gap-4 p-4" aria-busy="true" aria-label="Loading transactions">
    {Array.from({ length: PAGE_SIZE }, (_, index) => (
      <div key={index} className="flex items-center gap-4">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    ))}
  </div>
);

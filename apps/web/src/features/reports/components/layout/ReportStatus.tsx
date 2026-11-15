import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { REPORT_SKELETON_ROWS } from "../../constants.ts";
import type { ReportStatusProps } from "../../types.ts";

/** A report's loading and error states; the figures show once they have loaded. */
export const ReportStatus = ({ label, isPending, isError, error, onRetry, children }: ReportStatusProps) => {
  if (isPending) return <SkeletonLayout label={`Loading the ${label}`} rows={REPORT_SKELETON_ROWS} />;

  if (isError) {
    return <ErrorState title={`Couldn't load the ${label}`} description={getErrorMessage(error)} onRetry={onRetry} />;
  }

  return children;
};

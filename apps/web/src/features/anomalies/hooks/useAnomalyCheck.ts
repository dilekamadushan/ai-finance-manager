import { useQuery } from "@tanstack/react-query";
import { anomalyQueries, useStartAnomalyCheckMutation } from "@/api/anomalies/index.ts";

/** "Check now" and whether a check is running (started here, by the schedule, or in another tab). */
export const useAnomalyCheck = () => {
  const { data: checkStatus } = useQuery(anomalyQueries.checkStatus());
  const startCheckMutation = useStartAnomalyCheckMutation();
  const isChecking = startCheckMutation.isPending || checkStatus?.running === true;
  const lastCheckFailed = !isChecking && checkStatus?.lastCheckFailed === true;

  return {
    isChecking,
    lastCheckFailed,
    startCheck: () => startCheckMutation.mutate(),
    startError: startCheckMutation.error,
  };
};

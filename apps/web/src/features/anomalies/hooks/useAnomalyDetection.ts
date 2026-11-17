import { useQuery } from "@tanstack/react-query";
import { anomalyQueries, useStartAnomalyDetectionMutation } from "@/api/anomalies/index.ts";

/** "Check now" and whether a check is running (started here, by the schedule, or in another tab). */
export const useAnomalyDetection = () => {
  const { data: detectionStatus } = useQuery(anomalyQueries.detectionStatus());
  const startDetectionMutation = useStartAnomalyDetectionMutation();

  const isChecking = startDetectionMutation.isPending || detectionStatus?.running === true;
  const lastCheckFailed = !isChecking && detectionStatus?.lastCheckFailed === true;

  return {
    isChecking,
    lastCheckFailed,
    startDetection: () => startDetectionMutation.mutate(),
    startError: startDetectionMutation.error,
  };
};

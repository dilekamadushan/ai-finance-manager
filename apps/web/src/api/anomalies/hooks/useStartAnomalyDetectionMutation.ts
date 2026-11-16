import { useMutation } from "@tanstack/react-query";
import { anomalyQueries } from "../anomalyQueries.ts";
import { startAnomalyDetection } from "../requests/startAnomalyDetection.ts";

/** The check runs in the background; invalidating the status starts its polling. */
export const useStartAnomalyDetectionMutation = () =>
  useMutation({
    mutationFn: startAnomalyDetection,
    meta: { invalidates: [anomalyQueries.detectionStatus().queryKey] },
  });

import { useMutation } from "@tanstack/react-query";
import { anomalyQueries } from "../anomalyQueries.ts";
import { startAnomalyCheck } from "../requests/startAnomalyCheck.ts";

/** The check runs in the background; invalidating the status starts its polling. */
export const useStartAnomalyCheckMutation = () =>
  useMutation({ mutationFn: startAnomalyCheck, meta: { invalidates: anomalyQueries.checkStatus().queryKey } });

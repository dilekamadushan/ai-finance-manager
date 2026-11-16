import { useMutation } from "@tanstack/react-query";
import { anomalyQueries } from "../anomalyQueries.ts";
import { dismissAnomaly } from "../requests/dismissAnomaly.ts";

export const useDismissAnomalyMutation = () =>
  useMutation({ mutationFn: dismissAnomaly, meta: { invalidates: [anomalyQueries.all()] } });

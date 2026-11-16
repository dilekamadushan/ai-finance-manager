import { useEffect, useRef } from "react";

/** A check runs in agent-service in the background; when it ends, load the alerts it recorded. */
export const useRefetchWhenCheckEnds = (isChecking: boolean, refetch: () => unknown) => {
  const wasChecking = useRef(isChecking);

  useEffect(() => {
    if (wasChecking.current && !isChecking) refetch();

    wasChecking.current = isChecking;
  }, [isChecking, refetch]);
};

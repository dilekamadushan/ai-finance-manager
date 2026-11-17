import { useMutation } from "@tanstack/react-query";
import { recordAccountCorrection } from "../requests/recordAccountCorrection.ts";

/** Changes nothing on screen, so it makes no query stale. */
export const useRecordAccountCorrectionMutation = () => useMutation({ mutationFn: recordAccountCorrection });

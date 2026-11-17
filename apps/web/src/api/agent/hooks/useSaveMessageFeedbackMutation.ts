import { useMutation } from "@tanstack/react-query";
import { saveMessageFeedback } from "../requests/saveMessageFeedback.ts";

/** The open chat shows the rating itself; a reopened chat loads it with its history, so nothing goes stale. */
export const useSaveMessageFeedbackMutation = () => useMutation({ mutationFn: saveMessageFeedback });

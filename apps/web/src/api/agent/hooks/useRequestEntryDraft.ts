import { useMutation } from "@tanstack/react-query";
import { requestEntryDraft } from "../requests/requestEntryDraft.ts";

export const useRequestEntryDraft = () => useMutation({ mutationFn: requestEntryDraft });

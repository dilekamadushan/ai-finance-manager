import { useMutation } from "@tanstack/react-query";
import { requestEntryDraft } from "./requestEntryDraft.ts";

export const useRequestEntryDraft = () => useMutation({ mutationFn: requestEntryDraft });

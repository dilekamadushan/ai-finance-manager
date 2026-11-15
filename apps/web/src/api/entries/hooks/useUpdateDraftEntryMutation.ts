import { useMutation } from "@tanstack/react-query";
import { entryQueries } from "../entryQueries.ts";
import { updateDraftEntry } from "../requests/updateDraftEntry.ts";

export const useUpdateDraftEntryMutation = () =>
  useMutation({ mutationFn: updateDraftEntry, meta: { invalidates: entryQueries.all() } });

import { useMutation } from "@tanstack/react-query";
import { entryQueries } from "../entryQueries.ts";
import { reverseEntry } from "../requests/reverseEntry.ts";

export const useReverseEntryMutation = () =>
  useMutation({ mutationFn: reverseEntry, meta: { invalidates: entryQueries.all() } });

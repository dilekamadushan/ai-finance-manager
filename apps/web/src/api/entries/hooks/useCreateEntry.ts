import { useMutation } from "@tanstack/react-query";
import { entryQueries } from "../entryQueries.ts";
import { createEntry } from "../requests/createEntry.ts";

export const useCreateEntry = () => useMutation({ mutationFn: createEntry, meta: { invalidates: entryQueries.all() } });

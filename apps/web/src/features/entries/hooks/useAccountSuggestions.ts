import { useQuery } from "@tanstack/react-query";
import { useWatch } from "react-hook-form";
import { conversationQueries } from "@/api/agent/index.ts";
import { useDebouncedValue } from "@/hooks/useDebouncedValue.ts";
import { MIN_SUGGESTION_DESCRIPTION_LENGTH, SUGGESTION_DEBOUNCE_MS } from "../constants.ts";
import type { AccountSuggestionsOptions } from "../types.ts";

/** The AI's accounts for the description, asked once typing stops; a newer description cancels the older request. */
export const useAccountSuggestions = ({ control, enabled }: AccountSuggestionsOptions) => {
  const description = useWatch({ control, name: "description" });

  const debouncedDescription = useDebouncedValue(description.trim(), SUGGESTION_DEBOUNCE_MS);

  const { data: suggestedLines = [], isFetching } = useQuery({
    ...conversationQueries.accountSuggestions(debouncedDescription),
    enabled: enabled && debouncedDescription.length >= MIN_SUGGESTION_DESCRIPTION_LENGTH,
  });

  return { suggestedLines, isFinding: isFetching };
};

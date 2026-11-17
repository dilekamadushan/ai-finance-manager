import { workingMemorySchema } from "../agents/accounting/setup/workingMemorySchema.ts";
import type { WorkingMemoryProfile } from "./types.ts";

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** The stored profile; empty when there is none yet, null when it can't be read (so it is never overwritten). */
export const readWorkingMemoryProfile = (profileText: string | null): WorkingMemoryProfile | null => {
  if (!profileText) return {};

  const parsedProfile = workingMemorySchema.safeParse(parseJson(profileText));

  return parsedProfile.success ? parsedProfile.data : null;
};

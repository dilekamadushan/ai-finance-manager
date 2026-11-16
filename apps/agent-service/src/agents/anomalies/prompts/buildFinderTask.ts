import { describeDismissedAnomalies } from "./describeDismissedAnomalies.ts";
import { describePeriodEntries } from "./describePeriodEntries.ts";
import { describeUserProfile } from "./describeUserProfile.ts";
import type { FinderTaskInput } from "../types.ts";

/** One check's task: the period with every entry in it, what the user already dismissed, and their own notes. */
export const buildFinderTask = ({
  period,
  today,
  dismissedAnomalies,
  periodRecords,
  userProfile,
}: FinderTaskInput) => `Today is ${today}.

Check the entries dated ${period.from} to ${period.to}. They are all listed below. Earlier entries are history: look them up to learn what is normal, never flag them.

${describePeriodEntries(periodRecords)}

The user already said these are not anomalies; don't flag them, or the same thing on another entry, again:
${describeDismissedAnomalies(dismissedAnomalies)}

What the user has told us about how they record things (their words, not checked facts):
${describeUserProfile(userProfile)}`;

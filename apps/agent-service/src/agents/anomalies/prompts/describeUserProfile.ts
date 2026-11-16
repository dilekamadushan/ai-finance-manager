/** The user's own notes as context; the agents are told they are the user's words, not checked facts. */
export const describeUserProfile = (userProfile: string | null) => userProfile?.trim() || "Nothing yet.";

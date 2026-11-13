import { logContext } from "./logContext.ts";

export const setLogUserId = (userId: string) => {
  const context = logContext.getStore();

  if (context) context.userId = userId;
};

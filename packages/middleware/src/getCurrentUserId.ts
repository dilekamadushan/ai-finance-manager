import type { Request } from "express";

export const getCurrentUserId = (request: Request) => {
  if (!request.userId) throw new Error("Auth middleware did not run before this route");

  return request.userId;
};

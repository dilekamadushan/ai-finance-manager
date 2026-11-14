import type { Request } from "express";

export const getCurrentUserId = (request: Request) => {
  return request.userId!;
};

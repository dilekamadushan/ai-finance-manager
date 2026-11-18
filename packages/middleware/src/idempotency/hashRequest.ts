import { createHash } from "node:crypto";
import type { Request } from "express";

export const hashRequest = (request: Request) =>
  createHash("sha256")
    .update(`${request.method} ${request.originalUrl} ${JSON.stringify(request.body ?? null)}`)
    .digest("hex");

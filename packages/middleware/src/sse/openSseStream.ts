import type { Response } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { SSE_HEARTBEAT } from "../constants.ts";
import type { SseEvent } from "../types.ts";

export const openSseStream = (response: Response) => {
  response.status(HTTP_STATUS.ok);

  response.set({
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
    "x-accel-buffering": "no",
  });

  response.flushHeaders();
};

export const sendSseEvent = <Event extends SseEvent>(response: Response, event: Event) => {
  if (!response.writableEnded) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
};

export const sendSseHeartbeat = (response: Response) => {
  if (!response.writableEnded) response.write(SSE_HEARTBEAT);
};

import type { Response } from "express";
import { type AgentStreamEvent, HTTP_STATUS } from "@spiich/shared";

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

export const sendSseEvent = (response: Response, event: AgentStreamEvent) => {
  if (!response.writableEnded) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
};

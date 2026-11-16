import type { Request, Response } from "express";
import { SSE_HEARTBEAT_MS } from "./constants.ts";
import { openSseStream, sendSseEvent, sendSseHeartbeat } from "./openSseStream.ts";
import type { ChangeStreamOptions } from "./types.ts";

/** A route handler that keeps an event stream open and sends `event` each time the user's data changes. */
export const createChangeStreamHandler =
  ({ changeSource, event }: ChangeStreamOptions) =>
  (request: Request, response: Response) => {
    const userId = request.userId;
    const heartbeat = setInterval(() => sendSseHeartbeat(response), SSE_HEARTBEAT_MS);
    const onChange = sendSseEvent.bind(null, response, event);

    openSseStream(response);
    changeSource.subscribe(userId, onChange);

    request.on("close", () => {
      clearInterval(heartbeat);
      changeSource.unsubscribe(userId, onChange);
    });
  };

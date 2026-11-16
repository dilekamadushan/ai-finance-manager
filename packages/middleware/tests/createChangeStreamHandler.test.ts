import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { afterEach, describe, expect, it } from "vitest";
import { createChangeStreamHandler } from "../src/createChangeStreamHandler.ts";

const USER_ID = "user-1";

/** A change source that keeps its subscribers, so a test can announce a change and see who is still listening. */
const createFakeChangeSource = () => {
  const handlersByUser = new Map<string, Set<() => void>>();

  return {
    handlersByUser,
    subscribe: (userId: string, onChange: () => void) =>
      handlersByUser.set(userId, new Set([...(handlersByUser.get(userId) ?? []), onChange])),
    unsubscribe: (userId: string, onChange: () => void) => handlersByUser.get(userId)?.delete(onChange),
    announce: (userId: string) => handlersByUser.get(userId)?.forEach((onChange) => onChange()),
  };
};

let server: Server;

const startServer = (changeSource: ReturnType<typeof createFakeChangeSource>) => {
  const app = express();

  app.use((request, _response, next) => {
    request.userId = USER_ID;
    next();
  });

  app.get("/events", createChangeStreamHandler({ changeSource, event: { type: "ledger.changed" } }));
  server = app.listen(0);

  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/events`;
};

afterEach(() => {
  server.close();
});

describe("createChangeStreamHandler", () => {
  it("opens an event stream and sends the event each time the user's data changes", async () => {
    const changeSource = createFakeChangeSource();
    const abortController = new AbortController();
    const response = await fetch(startServer(changeSource), { signal: abortController.signal });
    const streamReader = response.body!.pipeThrough(new TextDecoderStream()).getReader();

    expect(response.headers.get("content-type")).toContain("text/event-stream");
    expect(changeSource.handlersByUser.get(USER_ID)?.size).toBe(1);

    changeSource.announce(USER_ID);

    expect((await streamReader.read()).value).toBe('event: ledger.changed\ndata: {"type":"ledger.changed"}\n\n');

    abortController.abort();
  });

  it("stops listening when the client disconnects", async () => {
    const changeSource = createFakeChangeSource();
    const abortController = new AbortController();

    await fetch(startServer(changeSource), { signal: abortController.signal });

    expect(changeSource.handlersByUser.get(USER_ID)?.size).toBe(1);

    abortController.abort();

    await expect.poll(() => changeSource.handlersByUser.get(USER_ID)?.size).toBe(0);
  });
});
